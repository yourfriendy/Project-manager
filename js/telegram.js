// Telegram Bot configuration and project export logic

async function sendToTelegram(payload, isDocument = false, projectName = 'Project Manager', filename = null, mimeType = null) {
    const config = getTelegramConfig();
    const token = config.token.trim();
    const chatId = config.chatId.trim();
    const telegramSetupModal = document.getElementById('telegramSetupModal');

    if (!token || !chatId) {
        alert('Telegram Bot not configured. Please set up the Bot Token and Chat ID first.');
        showModal(telegramSetupModal);
        return false;
    }

    let apiUrl;
    const fetchOptions = {};
    const escapeMarkdownV2 = (text) => text.replace(/([_*\[\]()~`>#+=\-|{}\.!])/g, '\\$1');
    const markdownCaption = `*Project:* ${escapeMarkdownV2(projectName)}`;

    if (isDocument && payload instanceof Blob && filename && mimeType) {
        apiUrl = `https://api.telegram.org/bot${token}/sendDocument`;

        const formData = new FormData();
        formData.append('chat_id', chatId);
        formData.append('caption', markdownCaption);
        formData.append('parse_mode', 'MarkdownV2');
        formData.append('document', payload, filename);

        fetchOptions.method = 'POST';
        fetchOptions.body = formData;
    } else if (typeof payload === 'string') {
        apiUrl = `https://api.telegram.org/bot${token}/sendMessage`;

        fetchOptions.method = 'POST';
        fetchOptions.headers = { 'Content-Type': 'application/json' };
        fetchOptions.body = JSON.stringify({
            chat_id: chatId,
            text: payload,
            parse_mode: 'MarkdownV2'
        });
    } else {
        console.error('Invalid payload type for Telegram export.');
        return false;
    }

    try {
        const response = await fetch(apiUrl, fetchOptions);
        const data = await response.json();

        if (data.ok) {
            return true;
        }

        let errorMessage = `Failed to send to Telegram (Status: ${response.status}).`;
        if (data.description) {
            errorMessage += ` Error: ${data.description}`;
        } else if (data.error_code === 401) {
            errorMessage += ' Error: Invalid Bot Token.';
        } else if (data.error_code === 400 && data.description && data.description.includes('chat not found')) {
            errorMessage += ' Error: Invalid Chat ID or bot is not a member of the chat.';
        }
        alert(errorMessage);
        console.error('Telegram error data:', data);
        return false;
    } catch (error) {
        alert('Network error while connecting to Telegram API.');
        console.error('Telegram API error:', error);
        return false;
    }
}

function initTelegram() {
    const setupTelegramBtn = document.getElementById('setupTelegramBtn');
    const exportAllTelegramBtn = document.getElementById('exportAllTelegramBtn');
    const telegramSetupModal = document.getElementById('telegramSetupModal');
    const botTokenInput = document.getElementById('botTokenInput');
    const chatIdInput = document.getElementById('chatIdInput');
    const saveTelegramSetup = document.getElementById('saveTelegramSetup');
    const cancelTelegramSetup = document.getElementById('cancelTelegramSetup');

    setupTelegramBtn.addEventListener('click', () => {
        const config = getTelegramConfig();
        botTokenInput.value = config.token;
        chatIdInput.value = config.chatId;
        showModal(telegramSetupModal);
    });

    saveTelegramSetup.addEventListener('click', () => {
        const token = botTokenInput.value.trim();
        const chatId = chatIdInput.value.trim();
        if (!token || !chatId) {
            alert('Both Bot Token and Chat ID are required.');
            return;
        }
        saveTelegramConfig(token, chatId);
        hideModal(telegramSetupModal);
        alert('Telegram configuration saved successfully!');
    });

    cancelTelegramSetup.addEventListener('click', () => hideModal(telegramSetupModal));

    exportAllTelegramBtn.addEventListener('click', async () => {
        const projects = getProjects();
        if (projects.length === 0) {
            alert('No projects to export.');
            return;
        }

        if (!confirm(`Are you sure you want to export all ${projects.length} saved projects to Telegram as individual HTML files?`)) {
            return;
        }

        let successCount = 0;
        let failedCount = 0;

        for (const project of projects) {
            const combinedCode = generateCombinedHTML(project);
            const fileName = `${project.name.replace(/[^a-z0-9_.-]/gi, '_')}.html`;
            const blob = new Blob([combinedCode], { type: 'text/html' });

            const sent = await sendToTelegram(blob, true, project.name, fileName, 'text/html');
            if (sent) {
                successCount++;
            } else {
                failedCount++;
                const config = getTelegramConfig();
                if (!config.token || !config.chatId) break;
            }
        }

        alert(`Export finished. Successes: ${successCount} files sent. Failures: ${failedCount}.`);
    });
}
