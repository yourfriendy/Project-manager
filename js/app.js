// Application bootstrap: theme, editor lifecycle, keyboard shortcuts, file upload, and feature init

let editorInitialized = false;
let currentEditorInstance = null;

function openEditor(projectToLoad = null) {
    const editorModal = document.getElementById('editorModal');
    const mainPageContent = document.getElementById('mainPageContent');
    const mainHeader = document.getElementById('mainHeader');

    mainPageContent.style.display = 'none';
    mainHeader.style.display = 'none';
    document.body.classList.add('editor-active');

    if (!editorInitialized) {
        editorModal.innerHTML = editorContentHTML;
        currentEditorInstance = initializeCodeEditor(editorModal, getProjects, saveProjects, closeEditor);
        editorInitialized = true;
    }

    const htmlCode = editorModal.querySelector('#htmlCode');
    const cssCode = editorModal.querySelector('#cssCode');
    const jsCode = editorModal.querySelector('#jsCode');
    const saveProjectNameInput = editorModal.querySelector('#saveProjectName');
    const projectNameInput = editorModal.querySelector('#projectName');

    if (projectToLoad) {
        htmlCode.value = projectToLoad.html || '';
        cssCode.value = projectToLoad.css || '';
        jsCode.value = projectToLoad.js || '';
        saveProjectNameInput.value = projectToLoad.name;
        projectNameInput.value = projectToLoad.name;
        editorModal.querySelector('header h1').textContent = `Editing: ${projectToLoad.name}`;
    } else {
        htmlCode.value = '';
        cssCode.value = '';
        jsCode.value = '';
        saveProjectNameInput.value = '';
        projectNameInput.value = '';
        editorModal.querySelector('header h1').textContent = 'New Project';
    }

    htmlCode.dispatchEvent(new Event('input'));

    editorModal.style.display = 'flex';
    requestAnimationFrame(() => {
        editorModal.classList.add('visible');
    });
}

function closeEditor() {
    const editorModal = document.getElementById('editorModal');
    const mainPageContent = document.getElementById('mainPageContent');
    const mainHeader = document.getElementById('mainHeader');

    editorModal.classList.remove('visible');
    editorModal.addEventListener('transitionend', function handler() {
        editorModal.removeEventListener('transitionend', handler);

        editorModal.style.display = 'none';
        document.body.classList.remove('editor-active');
        mainPageContent.style.display = 'block';
        mainHeader.style.display = 'flex';

        renderProjectCards();
    }, { once: true });
}

document.addEventListener('DOMContentLoaded', () => {
    const editorModal = document.getElementById('editorModal');
    const addProjectBtn = document.getElementById('addProjectBtn');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const fileUploader = document.getElementById('fileUploader');
    const shortcutsBtn = document.getElementById('shortcutsBtn');
    const shortcutsModal = document.getElementById('shortcutsModal');
    const okShortcuts = document.getElementById('okShortcuts');

    // Theme setup
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
    applyTheme(getThemePreference());

    // Global modal & shortcuts handlers
    initModalCloseHandlers();
    shortcutsBtn.addEventListener('click', () => showModal(shortcutsModal));
    okShortcuts.addEventListener('click', () => hideModal(shortcutsModal));

    // Editor entry point
    addProjectBtn.addEventListener('click', () => openEditor());

    // Auto-save unsaved editor work on unload
    window.addEventListener('beforeunload', () => {
        if (editorModal.classList.contains('visible') && currentEditorInstance && currentEditorInstance.isWorkUnsaved()) {
            currentEditorInstance.saveIncompleteProjectSilent();
        }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;
        const editorVisible = editorModal.classList.contains('visible');

        if (e.key === 'Escape') {
            const visibleModal = document.querySelector('.modal.visible');
            if (visibleModal) {
                e.preventDefault();
                hideModal(visibleModal);
                return;
            }
        }

        if (editorVisible && currentEditorInstance) {
            const fullscreenVisible = editorModal.querySelector('#fullscreenEditor').classList.contains('visible');

            if (isCmdOrCtrl) {
                switch (e.key.toLowerCase()) {
                    case 's':
                        e.preventDefault();
                        currentEditorInstance.showSaveModal();
                        break;
                    case 'o':
                        e.preventDefault();
                        currentEditorInstance.showLoadModal();
                        break;
                    case 'q':
                        e.preventDefault();
                        editorModal.querySelector('#backToProjectsBtn').click();
                        break;
                    case 'enter':
                        e.preventDefault();
                        editorModal.querySelector('#openInNewBtn').click();
                        break;
                    case 'f':
                        if (fullscreenVisible) {
                            e.preventDefault();
                            currentEditorInstance.showFindReplaceBar();
                        }
                        break;
                    case 'g':
                        if (fullscreenVisible) {
                            e.preventDefault();
                            currentEditorInstance.showJumpToLineBar();
                        }
                        break;
                }
            }

            if (e.key === 'Z' && isCmdOrCtrl && e.shiftKey && fullscreenVisible) {
                e.preventDefault();
                editorModal.querySelector('#menuRedoBtn').click();
            }
        }
    });

    // Global file uploader for HTML/CSS/JS editor panes
    fileUploader.addEventListener('change', function (event) {
        const file = event.target.files[0];
        if (!file) return;

        const targetId = this.getAttribute('data-upload-target');
        if (editorModal.classList.contains('visible') && editorInitialized) {
            const targetTextarea = editorModal.querySelector(`#${targetId}`);
            if (targetTextarea) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    targetTextarea.value = e.target.result;
                    targetTextarea.dispatchEvent(new Event('input'));

                    const fullscreenTextarea = editorModal.querySelector('#fullscreenTextarea');
                    if (fullscreenTextarea && fullscreenTextarea.getAttribute('data-current-editor-id') === targetId) {
                        fullscreenTextarea.value = e.target.result;
                        if (currentEditorInstance && typeof currentEditorInstance.updateLineNumbers === 'function') {
                            currentEditorInstance.updateLineNumbers();
                        }
                    }
                };
                reader.onerror = function () {
                    alert('Error reading file.');
                    console.error('File reading error:', reader.error);
                };
                reader.readAsText(file);
            }
        }
    });

    // Initialize feature modules & render initial projects
    initProjectImportExport();
    initTelegram();
    initWebappPackager();
    initGitHubSync();
    renderProjectCards();
});
