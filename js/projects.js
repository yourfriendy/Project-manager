// Project cards grid rendering and JSON backup import/export

function renderProjectCards() {
    const projectCardsGrid = document.getElementById('projectCardsGrid');
    const noProjectsMessage = document.getElementById('noProjectsMessage');
    const projects = getProjects();

    projects.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    projectCardsGrid.innerHTML = '';

    if (projects.length === 0) {
        noProjectsMessage.style.display = 'block';
        return;
    }

    noProjectsMessage.style.display = 'none';
    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.projectName = project.name;
        card.innerHTML = `
            <h3>${escapeHtml(project.name)}</h3>
            <p>Last modified: ${new Date(project.timestamp).toLocaleString()}</p>
            <div class="project-card-actions">
                <button class="secondary edit-project-btn" data-project-name="${escapeHtml(project.name)}">
                    <svg class="icon icon-small" viewBox="0 0 24 24"><path d="M17 3a2.85 2.85 0 0 0-4 0L10 6l-7 7v4h4l7-7 3-3a2.85 2.85 0 0 0 0-4z"/><line x1="10" y1="14" x2="14" y2="10"/></svg>
                    Edit
                </button>
                <button class="danger delete-project-btn" data-project-name="${escapeHtml(project.name)}">
                    <svg class="icon icon-small" viewBox="0 0 24 24"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M4 7h16"/><path d="M18 7l-1 12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 7"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg>
                    Delete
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
                if (projectToLoad) {
                    openProjectInNewTab(projectToLoad);
                }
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
