// PWA / Webapp ZIP packaging via JSZip

function initWebappPackager() {
    const makeWebappBtn = document.getElementById('makeWebappBtn');
    const makeWebappModal = document.getElementById('makeWebappModal');
    const webappProjectSelect = document.getElementById('webappProjectSelect');
    const webappAppName = document.getElementById('webappAppName');
    const webappPackageName = document.getElementById('webappPackageName');
    const webappIconUploadBtn = document.getElementById('webappIconUploadBtn');
    const webappIconStatus = document.getElementById('webappIconStatus');
    const iconFileUploader = document.getElementById('iconFileUploader');
    const confirmWebapp = document.getElementById('confirmWebapp');
    const cancelWebapp = document.getElementById('cancelWebapp');

    let currentIconFile = null;

    function updateWebappProjectList() {
        const projects = getProjects();
        webappProjectSelect.innerHTML = '<option value="">-- Select a project --</option>';
        projects.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.name;
            opt.textContent = p.name;
            webappProjectSelect.appendChild(opt);
        });
    }

    function openMakeWebappModal() {
        updateWebappProjectList();
        webappAppName.value = '';
        webappPackageName.value = '/';
        currentIconFile = null;
        webappIconStatus.textContent = 'No icon selected. Will use default.';
        showModal(makeWebappModal);
    }

    async function confirmMakeWebapp() {
        const projectName = webappProjectSelect.value;
        const appName = webappAppName.value.trim();
        const startUrl = webappPackageName.value.trim();

        if (!projectName) { alert('Please select a project.'); return; }
        if (!appName) { alert('Please enter an Application Name.'); return; }
        if (!startUrl) { alert('Please enter a Start URL (e.g., / or /index.html).'); return; }

        const project = getProjects().find(p => p.name === projectName);
        if (!project) { alert('Project not found.'); return; }

        hideModal(makeWebappModal);
        alert('Building Webapp ZIP. Please wait...');

        try {
            const zip = new JSZip();

            const htmlContent = project.html || '';
            const cssContent = project.css || '/* Add your CSS here */';
            const jsContent = project.js || '/* Add your JavaScript here */';

            zip.file('style.css', cssContent);
            zip.file('script.js', jsContent);

            const iconFileName = currentIconFile ? currentIconFile.name : 'default_icon.png';
            const iconPath = `icon/${iconFileName}`;

            const pwaIndexHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(appName)}</title>
    <link rel="stylesheet" href="style.css">
    <link rel="manifest" href="manifest.json">
    <link rel="icon" href="${escapeHtml(iconPath)}">
    <meta name="theme-color" content="#007AFF">
    <!-- PWA enhancements -->
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <script src="script.js" defer><\/script>
</head>
<body>
    ${htmlContent}
</body>
</html>`;

            zip.file('index.html', pwaIndexHtml);

            const manifest = {
                name: appName,
                short_name: appName,
                start_url: startUrl,
                display: 'standalone',
                background_color: '#ffffff',
                theme_color: '#007AFF',
                icons: [
                    {
                        src: iconPath,
                        sizes: '512x512',
                        type: currentIconFile ? (currentIconFile.type || 'image/png') : 'image/png'
                    }
                ]
            };
            zip.file('manifest.json', JSON.stringify(manifest, null, 2));

            if (currentIconFile) {
                const iconData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result.split(',')[1]);
                    reader.onerror = reject;
                    reader.readAsDataURL(currentIconFile);
                });
                zip.file(iconPath, iconData, { base64: true });
            } else {
                const defaultIconData = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
                zip.file('icon/default_icon.png', defaultIconData, { base64: true });
            }

            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const fileName = `${appName.toLowerCase().replace(/\s/g, '-')}-webapp.zip`;
            const downloadUrl = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(downloadUrl);

            alert('Webapp ZIP downloaded successfully!');
        } catch (error) {
            console.error('Webapp creation error:', error);
            alert('Failed to create webapp: ' + error.message);
        }
    }

    makeWebappBtn.addEventListener('click', openMakeWebappModal);

    webappIconUploadBtn.addEventListener('click', () => {
        iconFileUploader.value = null;
        iconFileUploader.click();
    });

    iconFileUploader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            currentIconFile = file;
            webappIconStatus.textContent = `Icon selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        } else {
            currentIconFile = null;
            webappIconStatus.textContent = 'No icon selected. Will use default.';
        }
    });

    cancelWebapp.addEventListener('click', () => hideModal(makeWebappModal));
    confirmWebapp.addEventListener('click', confirmMakeWebapp);
}
