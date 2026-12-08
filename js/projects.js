// Project cards grid rendering, search/sort, workspace stats, starter templates, and JSON import/export

const STARTER_TEMPLATES = {
    landing: {
        name: 'Modern Hero Page',
        html: `<section class="hero">\n  <span class="pill">Launch Ready</span>\n  <h1>Build fast with clean web primitives.</h1>\n  <p>Edit the HTML, CSS, and JS panes on the left to watch your changes update live.</p>\n  <button id="ctaBtn">Get Started</button>\n</section>`,
        css: `body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  font-family: system-ui, sans-serif;\n  background: radial-gradient(circle at top, #1e1b4b, #090b12);\n  color: #f8fafc;\n}\n.hero {\n  text-align: center;\n  max-width: 540px;\n  padding: 2rem;\n}\n.pill {\n  display: inline-block;\n  padding: 6px 14px;\n  border-radius: 999px;\n  background: rgba(99,102,241,0.2);\n  color: #a5b4fc;\n  font-size: 13px;\n  font-weight: 600;\n}\nh1 { font-size: 2.5rem; margin: 1rem 0 0.75rem; }\np { color: #94a3b8; line-height: 1.6; }\nbutton {\n  margin-top: 1.25rem;\n  padding: 12px 24px;\n  border: 0;\n  border-radius: 10px;\n  background: linear-gradient(135deg, #6366f1, #06b6d4);\n  color: #fff;\n  font-weight: 700;\n  cursor: pointer;\n}`,
        js: `document.getElementById('ctaBtn').addEventListener('click', () => {\n  alert('Ready to build!');\n});`
    },
    counter: {
        name: 'Interactive Counter',
        html: `<div class="card">\n  <h2>Counter Studio</h2>\n  <div id="value" class="count">0</div>\n  <div class="row">\n    <button id="dec">-1</button>\n    <button id="reset" class="ghost">Reset</button>\n    <button id="inc">+1</button>\n  </div>\n</div>`,
        css: `body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  font-family: system-ui, sans-serif;\n  background: #0f172a;\n  color: #f8fafc;\n}\n.card {\n  background: #1e293b;\n  padding: 2rem 2.5rem;\n  border-radius: 18px;\n  text-align: center;\n  box-shadow: 0 20px 50px rgba(0,0,0,0.4);\n}\n.count { font-size: 4rem; font-weight: 800; margin: 0.75rem 0 1.25rem; color: #38bdf8; }\n.row { display: flex; gap: 10px; justify-content: center; }\nbutton {\n  padding: 10px 18px;\n  border: 0;\n  border-radius: 10px;\n  background: #6366f1;\n  color: #fff;\n  font-weight: 700;\n  cursor: pointer;\n}\nbutton.ghost { background: #334155; }`,
        js: `let count = 0;\nconst valueEl = document.getElementById('value');\nconst render = () => { valueEl.textContent = count; };\ndocument.getElementById('inc').onclick = () => { count++; render(); };\ndocument.getElementById('dec').onclick = () => { count--; render(); };\ndocument.getElementById('reset').onclick = () => { count = 0; render(); };`
    },
    glasscard: {
        name: 'Glass Profile Card',
        html: `<article class="glass">\n  <div class="avatar">PM</div>\n  <h2>Creative Developer</h2>\n  <p>Building fast, tactile interfaces with pure HTML, CSS, and JavaScript.</p>\n  <div class="tags"><span>HTML5</span><span>CSS3</span><span>JavaScript</span></div>\n</article>`,
        css: `body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  font-family: system-ui, sans-serif;\n  background: linear-gradient(135deg, #312e81, #0f172a 60%, #155e75);\n  color: #fff;\n}\n.glass {\n  max-width: 340px;\n  padding: 2rem;\n  border-radius: 22px;\n  background: rgba(255,255,255,0.08);\n  border: 1px solid rgba(255,255,255,0.18);\n  backdrop-filter: blur(18px);\n  text-align: center;\n  box-shadow: 0 24px 60px rgba(0,0,0,0.45);\n}\n.avatar {\n  width: 64px; height: 64px; margin: 0 auto 1rem;\n  border-radius: 18px; display: grid; place-items: center;\n  font-weight: 800; font-size: 1.25rem;\n  background: linear-gradient(135deg, #6366f1, #06b6d4);\n}\np { color: rgba(255,255,255,0.75); line-height: 1.5; }\n.tags { display: flex; gap: 8px; justify-content: center; margin-top: 1rem; }\n.tags span {\n  font-size: 12px; padding: 4px 10px; border-radius: 999px;\n  background: rgba(255,255,255,0.12);\n}`,
        js: `console.log('Glass profile card loaded');`
    }
};

function updateWorkspaceStats() {
    const projectCountEl = document.getElementById('statProjectCount');
    const githubEl = document.getElementById('statGithubStatus');
    const telegramEl = document.getElementById('statTelegramStatus');

    const count = getProjects().length;
    if (projectCountEl) {
        projectCountEl.innerHTML = `<span class="stat-dot accent"></span><span>${count} ${count === 1 ? 'Project' : 'Projects'}</span>`;
    }

    if (githubEl) {
        const gh = getGitHubConfig();
        const connected = Boolean(gh.token && gh.username && gh.repo);
        githubEl.innerHTML = `<span class="stat-dot ${connected ? 'active' : ''}"></span><span>GitHub: ${connected ? escapeHtml(gh.repo) : 'Not Set'}</span>`;
    }

    if (telegramEl) {
        const tg = getTelegramConfig();
        const connected = Boolean(tg.token && tg.chatId);
        telegramEl.innerHTML = `<span class="stat-dot ${connected ? 'active' : ''}"></span><span>Telegram: ${connected ? 'Ready' : 'Not Set'}</span>`;
    }
}

function renderProjectCards() {
    const projectCardsGrid = document.getElementById('projectCardsGrid');
    const noProjectsMessage = document.getElementById('noProjectsMessage');
    const searchInput = document.getElementById('projectSearchInput');
    const sortSelect = document.getElementById('projectSortSelect');

    updateWorkspaceStats();

    let projects = getProjects();
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const sortBy = sortSelect ? sortSelect.value : 'newest';

    if (query) {
        projects = projects.filter(p => (p.name || '').toLowerCase().includes(query));
    }

    if (sortBy === 'oldest') {
        projects.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    } else if (sortBy === 'name') {
        projects.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else {
        projects.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    projectCardsGrid.innerHTML = '';

    if (projects.length === 0) {
        noProjectsMessage.style.display = 'block';
        const heading = noProjectsMessage.querySelector('h3');
        const desc = noProjectsMessage.querySelector('p');
        if (heading && desc) {
            if (query) {
                heading.textContent = 'No matching projects';
                desc.textContent = `Nothing matched "${searchInput.value.trim()}". Try another search term or create a new project.`;
            } else {
                heading.textContent = 'No projects yet';
                desc.textContent = 'Start from scratch or pick a quick-start template above to launch the live HTML, CSS & JS studio.';
            }
        }
        return;
    }

    noProjectsMessage.style.display = 'none';
    projects.forEach(project => {
        const hasHtml = Boolean((project.html || '').trim());
        const hasCss = Boolean((project.css || '').trim());
        const hasJs = Boolean((project.js || '').trim());
        const totalLines =
            (project.html ? project.html.split('\n').length : 0) +
            (project.css ? project.css.split('\n').length : 0) +
            (project.js ? project.js.split('\n').length : 0);

        const badgesHtml = [
            hasHtml ? '<span class="lang-badge html">HTML</span>' : '',
            hasCss ? '<span class="lang-badge css">CSS</span>' : '',
            hasJs ? '<span class="lang-badge js">JS</span>' : '',
            `<span class="lang-badge size">${totalLines} lines</span>`
        ].filter(Boolean).join('');

        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.projectName = project.name;
        card.innerHTML = `
            <div class="project-card-top">
                <h3>${escapeHtml(project.name)}</h3>
            </div>
            <p class="project-card-meta">
                <svg class="icon icon-small" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                ${new Date(project.timestamp).toLocaleString()}
            </p>
            <div class="project-badges">${badgesHtml}</div>
            <div class="project-card-actions">
                <button class="secondary preview-project-btn" data-project-name="${escapeHtml(project.name)}" title="Open Live Preview">
                    <svg class="icon icon-small" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    Preview
                </button>
                <button class="secondary edit-project-btn" data-project-name="${escapeHtml(project.name)}" title="Edit in Studio">
                    <svg class="icon icon-small" viewBox="0 0 24 24"><path d="M17 3a2.85 2.85 0 0 0-4 0L10 6l-7 7v4h4l7-7 3-3a2.85 2.85 0 0 0 0-4z"/><line x1="10" y1="14" x2="14" y2="10"/></svg>
                    Edit
                </button>
                <button class="danger delete-project-btn" data-project-name="${escapeHtml(project.name)}" title="Delete Project">
                    <svg class="icon icon-small" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M4 7h16"/><path d="M18 7l-1 12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 7"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg>
                </button>
            </div>
        `;
        projectCardsGrid.appendChild(card);
    });

    projectCardsGrid.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.project-card-actions')) {
                const projectName = card.dataset.projectName;
                const projectToLoad = getProjects().find(p => p.name === projectName);
                if (projectToLoad && typeof openEditor === 'function') {
                    openEditor(projectToLoad);
                }
            }
        });
    });

    projectCardsGrid.querySelectorAll('.preview-project-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const projectName = e.target.closest('button').dataset.projectName;
            const projectToLoad = getProjects().find(p => p.name === projectName);
            if (projectToLoad) {
                openProjectInNewTab(projectToLoad);
            }
        });
    });

    projectCardsGrid.querySelectorAll('.edit-project-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const projectName = e.target.closest('button').dataset.projectName;
            const projectToLoad = getProjects().find(p => p.name === projectName);
            if (projectToLoad && typeof openEditor === 'function') {
                openEditor(projectToLoad);
            }
        });
    });

    projectCardsGrid.querySelectorAll('.delete-project-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const projectName = e.target.closest('button').dataset.projectName;
            if (confirm(`Are you sure you want to delete project "${projectName}"?`)) {
                const updatedProjects = getProjects().filter(p => p.name !== projectName);
                saveProjects(updatedProjects);
            }
        });
    });
}

function initStarterTemplates() {
    document.querySelectorAll('.template-card[data-template]').forEach(card => {
        card.addEventListener('click', () => {
            const key = card.dataset.template;
            const tpl = STARTER_TEMPLATES[key];
            if (tpl && typeof openEditor === 'function') {
                openEditor({ ...tpl });
            }
        });
    });
}

function initProjectImportExport() {
    const exportProjectsBtn = document.getElementById('exportProjectsBtn');
    const importProjectsBtn = document.getElementById('importProjectsBtn');
    const jsonFileUploader = document.getElementById('jsonFileUploader');

    exportProjectsBtn.addEventListener('click', () => {
        const projects = getProjects();
        const dataStr = JSON.stringify(projects, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'code_playground_projects.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    importProjectsBtn.addEventListener('click', () => {
        jsonFileUploader.value = null;
        jsonFileUploader.click();
    });

    jsonFileUploader.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const importedProjects = JSON.parse(e.target.result);
                if (!Array.isArray(importedProjects)) {
                    alert('Invalid JSON file format. Expected an array of projects.');
                    return;
                }

                const currentProjects = getProjects();
                let importedCount = 0;
                let skippedCount = 0;

                importedProjects.forEach(newProject => {
                    if (newProject.name && typeof newProject.name === 'string') {
                        if (!('html' in newProject) || !('css' in newProject) || !('js' in newProject)) {
                            newProject.html = newProject.html || '';
                            newProject.css = newProject.css || '';
                            newProject.js = newProject.js || '';
                        }

                        const existingIndex = currentProjects.findIndex(p => p.name === newProject.name);
                        if (existingIndex === -1) {
                            currentProjects.push(newProject);
                            importedCount++;
                        } else {
                            const localTimestamp = new Date(currentProjects[existingIndex].timestamp || 0);
                            const importTimestamp = new Date(newProject.timestamp || 0);
                            if (importTimestamp > localTimestamp) {
                                currentProjects[existingIndex] = newProject;
                                importedCount++;
                            } else {
                                skippedCount++;
                            }
                        }
                    } else {
                        console.warn('Skipping malformed project entry:', newProject);
                    }
                });

                saveProjects(currentProjects);
                alert(`Import complete!\n${importedCount} projects imported or updated.\n${skippedCount} projects skipped (local version was newer or identical).`);
            } catch (error) {
                alert('Error parsing JSON file. Please ensure it is a valid JSON format.');
                console.error('Import error:', error);
            }
        };
        reader.onerror = function () {
            alert('Error reading file.');
            console.error('File reading error:', reader.error);
        };
        reader.readAsText(file);
    });
}
