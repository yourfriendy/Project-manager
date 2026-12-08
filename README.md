# Project Manager

A browser-based HTML/CSS/JS code playground and project manager with live preview, fullscreen code editor, `localStorage` persistence, GitHub sync, Telegram export, JSON backup/import, and PWA `.zip` packaging.

**Live App:** https://yourfriendy.github.io/Project-manager/

## Project Structure

```text
Project-manager/
├── index.html              # Main HTML5 entry point & modals
├── css/
│   └── styles.css          # Theme variables, layout, cards, editor, modals, responsive rules
├── js/
│   ├── storage.js          # localStorage persistence (projects, drafts, theme, GitHub/Telegram configs)
│   ├── ui.js               # Theme switcher, modal helpers, HTML escaping, combined HTML & preview tab
│   ├── editor-template.js  # Editor view HTML template
│   ├── projects.js         # Project cards grid & JSON import/export
│   ├── telegram.js         # Telegram Bot configuration & export
│   ├── webapp-packager.js  # JSZip PWA (.zip) packager with manifest & icon support
│   ├── github-sync.js      # GitHub Contents API push/pull sync
│   ├── editor.js           # Code editor, live preview, drafts, fullscreen editor, find/replace, jump-to-line
│   └── app.js              # Bootstrap & global keyboard shortcuts
├── brain/                  # AI Brain Kit 2.0 (installed)
├── docs/                   # Onboarding & plan templates
└── Root/                   # Vendored AI Brain Kit 2.0 installer
```

## Run Locally

No build step or dependencies required. Open `index.html` in a browser or serve it locally:

```bash
python3 -m http.server 8000
```