// Browser localStorage persistence for projects, drafts, theme, and integration configs

const STORAGE_KEYS = {
    PROJECTS: 'codePlaygroundProjects',
    INCOMPLETE: 'codePlaygroundIncompleteProjects',
    THEME: 'codePlaygroundTheme',
    TELEGRAM: 'telegramConfig',
    GITHUB: 'githubConfig'
};

function getProjects() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
}

function saveProjects(projects) {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    if (typeof renderProjectCards === 'function') {
        renderProjectCards();
    }
}

function getThemePreference() {
    return (
        localStorage.getItem(STORAGE_KEYS.THEME) ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    );
}

function saveThemePreference(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

function getTelegramConfig() {
    const config = localStorage.getItem(STORAGE_KEYS.TELEGRAM);
    return config ? JSON.parse(config) : { token: '', chatId: '' };
}

function saveTelegramConfig(token, chatId) {
    localStorage.setItem(STORAGE_KEYS.TELEGRAM, JSON.stringify({ token, chatId }));
}

function getGitHubConfig() {
    const config = localStorage.getItem(STORAGE_KEYS.GITHUB);
    return config ? JSON.parse(config) : { token: '', username: '', repo: '' };
}

function saveGitHubConfig(token, username, repo) {
    localStorage.setItem(STORAGE_KEYS.GITHUB, JSON.stringify({ token, username, repo }));
}
