// GitHub Contents API push/pull synchronization for saved projects

const GITHUB_API_BASE = 'https://api.github.com';
const PROJECTS_DIR = 'projects';

async function githubApiRequest(endpoint, options = {}) {
    const config = getGitHubConfig();
    if (!config.token) {
        throw new Error('GitHub Personal Access Token is not configured.');
    }

    const headers = {
        Authorization: `token ${config.token}`,
        Accept: 'application/vnd.github.v3+json',
        ...options.headers
    };

    const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, { ...options, headers });

    if (!response.ok) {
        const errorData = await response.json();
        const message = errorData.message || `API request failed with status ${response.status}`;
        console.error('GitHub API Error:', errorData);
        throw new Error(message);
    }

    if (response.status === 204 || response.headers.get('Content-Length') === '0') {
        return null;
    }

    return response.json();
}

function b64EncodeUnicode(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode('0x' + p1)));
}

function b64DecodeUnicode(str) {
    return decodeURIComponent(atob(str).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
}

function initGitHubSync() {
    const githubSyncBtn = document.getElementById('githubSyncBtn');
    const githubSetupModal = document.getElementById('githubSetupModal');
    const githubSyncModal = document.getElementById('githubSyncModal');
    const githubTokenInput = document.getElementById('githubTokenInput');
    const githubUsernameInput = document.getElementById('githubUsernameInput');
    const githubRepoInput = document.getElementById('githubRepoInput');
    const saveGithubSetup = document.getElementById('saveGithubSetup');
    const cancelGithubSetup = document.getElementById('cancelGithubSetup');
    const openGithubSetupBtn = document.getElementById('openGithubSetupBtn');
    const refreshSyncBtn = document.getElementById('refreshSyncBtn');
    const cancelSync = document.getElementById('cancelSync');
    const githubSyncContent = document.getElementById('githubSyncContent');
    const githubSyncStatus = document.getElementById('githubSyncStatus');

    async function pushProjectToGithub(projectName, button) {
        const config = getGitHubConfig();
        const project = getProjects().find(p => p.name === projectName);
        if (!project) {
            alert('Local project not found!');
            return;
        }

        const originalButtonText = button.innerHTML;
        button.innerHTML = 'Pushing...';
        button.disabled = true;

        try {
            const filePath = `${PROJECTS_DIR}/${projectName}.json`;
            const content = JSON.stringify(project, null, 2);

            let fileSha = null;
            try {
                const existingFile = await githubApiRequest(`/repos/${config.username}/${config.repo}/contents/${filePath}`);
                fileSha = existingFile.sha;
            } catch (e) {
                if (e.message.toLowerCase().includes('not found')) {
                    console.log(`File ${filePath} not found on GitHub. Creating new file.`);
                } else {
                    throw e;
                }
            }

            const payload = {
                message: `Update project: ${projectName}`,
                content: b64EncodeUnicode(content),
                sha: fileSha
            };

            await githubApiRequest(`/repos/${config.username}/${config.repo}/contents/${filePath}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            alert(`Project "${projectName}" successfully pushed to GitHub!`);
            await populateSyncModal();
        } catch (error) {
            alert(`Error pushing project: ${error.message}`);
        } finally {
            button.innerHTML = originalButtonText;
            button.disabled = false;
        }
    }

    async function pullProjectFromGithub(projectName, sha, button) {
        const config = getGitHubConfig();
        const originalButtonText = button.innerHTML;
        button.innerHTML = 'Pulling...';
        button.disabled = true;

        try {
            const fileData = await githubApiRequest(`/repos/${config.username}/${config.repo}/git/blobs/${sha}`);
            if (!fileData.content) throw new Error('File content not found in response.');

            const projectData = JSON.parse(b64DecodeUnicode(fileData.content));
            const projects = getProjects();
            const existingIndex = projects.findIndex(p => p.name === projectData.name);

            if (existingIndex > -1) {
                projects[existingIndex] = projectData;
            } else {
                projects.push(projectData);
            }

            saveProjects(projects);
            alert(`Project "${projectName}" successfully pulled and saved locally!`);
            await populateSyncModal();
        } catch (error) {
            alert(`Error pulling project: ${error.message}`);
        } finally {
            button.innerHTML = originalButtonText;
            button.disabled = false;
        }
    }

    async function populateSyncModal() {
        githubSyncStatus.textContent = 'Fetching data from GitHub...';
        githubSyncContent.innerHTML = '';

        try {
            const config = getGitHubConfig();
            if (!config.token || !config.username || !config.repo) {
                githubSyncStatus.innerHTML = 'GitHub is not configured. <button id="setupGithubFromSync" class="secondary">Setup Now</button>';
                document.getElementById('setupGithubFromSync').addEventListener('click', () => {
                    hideModal(githubSyncModal);
                    showModal(githubSetupModal);
                });
                return;
            }

            let remoteFiles = [];
            try {
                const contents = await githubApiRequest(`/repos/${config.username}/${config.repo}/contents/${PROJECTS_DIR}`);
                if (Array.isArray(contents)) {
                    remoteFiles = contents
                        .filter(file => file.name.endsWith('.json'))
                        .map(file => ({
                            name: file.name.replace('.json', ''),
                            sha: file.sha
                        }));
                }
            } catch (e) {
                if (e.message.toLowerCase().includes('not found')) {
                    console.log(`Directory ${PROJECTS_DIR} not found. Assuming empty repo.`);
                } else {
                    throw e;
                }
            }

            const localProjects = getProjects();
            const allNames = [...new Set([...localProjects.map(p => p.name), ...remoteFiles.map(f => f.name)])];
            let html = '';

            const toPush = [];
            const toPull = [];
            const inSync = [];
            const conflicted = [];

            for (const name of allNames) {
                const local = localProjects.find(p => p.name === name);
                const remote = remoteFiles.find(f => f.name === name);

                if (local && !remote) {
                    toPush.push({ name, type: 'local-only' });
                } else if (!local && remote) {
                    toPull.push({ name, sha: remote.sha, type: 'remote-only' });
                } else {
                    const localTime = new Date(local.timestamp).getTime();
                    const item = { name, localTime, sha: remote.sha };
                    try {
                        const fileData = await githubApiRequest(`/repos/${config.username}/${config.repo}/git/blobs/${remote.sha}`);
                        const remoteProject = JSON.parse(b64DecodeUnicode(fileData.content));
                        const remoteTime = new Date(remoteProject.timestamp).getTime();
                        item.remoteTime = remoteTime;

                        if (localTime > remoteTime) {
                            conflicted.push({ ...item, status: 'local-newer' });
                        } else if (remoteTime > localTime) {
                            conflicted.push({ ...item, status: 'remote-newer' });
                        } else {
                            inSync.push(item);
                        }
                    } catch (e) {
                        console.error(`Could not fetch details for ${name}: ${e.message}`);
                    }
                }
            }

            const renderItem = (project, action) => {
                let statusHtml = '';
                let buttonHtml = '';
                if (action === 'push') {
                    buttonHtml = `<button class="secondary push-to-github-btn" data-project-name="${escapeHtml(project.name)}">Push</button>`;
                    if (project.type !== 'local-only') {
                        statusHtml = '<span class="sync-project-status newer">Local is newer</span>';
                    }
                } else if (action === 'pull') {
                    buttonHtml = `<button class="pull-from-github-btn" data-project-name="${escapeHtml(project.name)}" data-sha="${escapeHtml(project.sha)}">Pull</button>`;
                    if (project.type !== 'remote-only') {
                        statusHtml = '<span class="sync-project-status older">Remote is newer</span>';
                    }
                }

                return `
                <li class="sync-list-item">
                    <div>
                        <div class="sync-project-name">${escapeHtml(project.name)}</div>
                        ${statusHtml}
                    </div>
                    ${buttonHtml}
                </li>`;
            };

            let hasActions = false;

            if (toPush.length > 0 || conflicted.some(p => p.status === 'local-newer')) {
                hasActions = true;
                html += '<h4 class="sync-section-header">Ready to Push to GitHub</h4><ul class="sync-list">';
                toPush.forEach(p => { html += renderItem(p, 'push'); });
                conflicted.filter(p => p.status === 'local-newer').forEach(p => { html += renderItem(p, 'push'); });
                html += '</ul>';
            }

            if (toPull.length > 0 || conflicted.some(p => p.status === 'remote-newer')) {
                hasActions = true;
                html += '<h4 class="sync-section-header">Available to Pull from GitHub</h4><ul class="sync-list">';
                toPull.forEach(p => { html += renderItem(p, 'pull'); });
                conflicted.filter(p => p.status === 'remote-newer').forEach(p => { html += renderItem(p, 'pull'); });
                html += '</ul>';
            }

            if (inSync.length > 0) {
                html += `<h4 class="sync-section-header">Projects in Sync (${inSync.length})</h4>`;
            }

            if (!hasActions && inSync.length > 0) {
                githubSyncStatus.textContent = 'All projects are in sync!';
            } else if (!hasActions && inSync.length === 0) {
                githubSyncStatus.textContent = 'No local or remote projects found.';
            } else {
                githubSyncStatus.textContent = '';
            }

            githubSyncContent.innerHTML = `<div class="sync-container">${html}</div>`;
        } catch (error) {
            githubSyncStatus.textContent = `Error: ${error.message}`;
        }
    }

    githubSyncBtn.addEventListener('click', () => {
        githubSyncContent.innerHTML = '';
        githubSyncStatus.textContent = 'Click Refresh to compare local and remote projects.';
        showModal(githubSyncModal);
    });

    saveGithubSetup.addEventListener('click', () => {
        const token = githubTokenInput.value.trim();
        const username = githubUsernameInput.value.trim();
        const repo = githubRepoInput.value.trim();

        if (!token || !username || !repo) {
            alert('All fields are required.');
            return;
        }
        saveGitHubConfig(token, username, repo);
        hideModal(githubSetupModal);
        alert('GitHub configuration saved!');
        showModal(githubSyncModal);
        populateSyncModal();
    });

    cancelGithubSetup.addEventListener('click', () => hideModal(githubSetupModal));
    cancelSync.addEventListener('click', () => { hideModal(githubSyncModal); renderProjectCards(); });
    refreshSyncBtn.addEventListener('click', populateSyncModal);

    openGithubSetupBtn.addEventListener('click', () => {
        const config = getGitHubConfig();
        githubTokenInput.value = config.token;
        githubUsernameInput.value = config.username;
        githubRepoInput.value = config.repo;
        hideModal(githubSyncModal);
        showModal(githubSetupModal);
    });

    githubSyncContent.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (!button) return;

        if (button.classList.contains('push-to-github-btn')) {
            const projectName = button.dataset.projectName;
            if (confirm(`Are you sure you want to push "${projectName}" to GitHub? This will overwrite the remote version if it exists.`)) {
                pushProjectToGithub(projectName, button);
            }
        } else if (button.classList.contains('pull-from-github-btn')) {
            const projectName = button.dataset.projectName;
            const sha = button.dataset.sha;
            if (confirm(`Are you sure you want to pull "${projectName}" from GitHub? This will overwrite your local version if it exists.`)) {
                pullProjectFromGithub(projectName, sha, button);
            }
        }
    });
}
