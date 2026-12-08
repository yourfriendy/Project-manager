// Shared UI helpers: theme switching, modals, HTML escaping, combined HTML generation, and preview tabs

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
    saveThemePreference(theme);

    const editorModal = document.getElementById('editorModal');
    const editorThemeToggleBtn = editorModal ? editorModal.querySelector('#themeToggleBtnEditor') : null;
    if (editorThemeToggleBtn) {
        if (document.body.classList.contains('dark-theme')) {
            editorThemeToggleBtn.classList.add('dark-theme-active');
        } else {
            editorThemeToggleBtn.classList.remove('dark-theme-active');
        }
    }
}

function showModal(modal) {
    modal.classList.add('visible');
    const firstInput = modal.querySelector('input[type="text"], input[type="password"], select, input[type="number"], input[type="url"]');
    if (firstInput) setTimeout(() => firstInput.focus(), 50);
}

function hideModal(modal) {
    modal.classList.remove('visible');
}

function initModalCloseHandlers() {
    document.querySelectorAll('.modal .close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.closest('.modal').id;
            hideModal(document.getElementById(modalId));
        });
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) hideModal(modal);
        });
    });
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function generateCombinedHTML(project, titleOverride = null) {
    const projectTitle = titleOverride || project.name || 'Code Playground Project';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${projectTitle}</title>
    <style>${project.css || ''}</style>
</head>
<body>
    ${project.html || ''}
    <script>${project.js || ''}<\/script>
</body>
</html>`;
}

function openProjectInNewTab(project) {
    const combinedCode = generateCombinedHTML(project);
    const blob = new Blob([combinedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const newWindow = window.open(url, '_blank');
    if (newWindow) {
        newWindow.focus();
    } else {
        alert('Pop-up blocked! Please allow pop-ups for this site to open the preview.');
    }
}
