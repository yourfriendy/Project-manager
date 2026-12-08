# STRUCTURE.md - every file and what it does

One line per file: ``- `path` — what it does``. `python3 brain/brain.py structure` fails if a file is missing here.
Rule: add/rename/move/delete a file => update this file in the same change. Do not read it whole: `brain.py map DIR`.

### Repo root
- `.gitignore` — Ignores AI Brain cache (`brain/.cache/`) and Python bytecode (`__pycache__/`).
- `index.html` — Clean HTML5 entry point, header toolbar, project cards container, global file inputs, and modals.
- `README.md` — Project overview, modular folder layout, local run command, and live GitHub Pages URL.

### Styles (`css/`)
- `css/styles.css` — Full stylesheet covering dark/light theme variables, header, buttons, project cards, code editor, fullscreen editor, modals, and responsive breakpoints.

### Application Modules (`js/`)
- `js/storage.js` — Browser `localStorage` CRUD helpers for projects, theme preference, GitHub config, and Telegram config.
- `js/ui.js` — Shared UI utilities for theme application, modal show/hide, HTML escaping, combined HTML generation, and opening previews in a new tab.
- `js/editor-template.js` — HTML markup template (`editorContentHTML`) dynamically injected into `#editorModal` on first open.
- `js/projects.js` — Renders saved project cards (`renderProjectCards`) and handles JSON backup import/export (`initProjectImportExport`).
- `js/telegram.js` — Telegram Bot setup modal and API client (`sendToTelegram`) for single or bulk project exports.
- `js/webapp-packager.js` — Packages any saved project into a downloadable PWA `.zip` (`index.html`, `style.css`, `script.js`, `manifest.json`, icon) via JSZip.
- `js/github-sync.js` — GitHub REST API client for configuring credentials, comparing timestamps, and pushing/pulling project JSON files to `projects/`.
- `js/editor.js` — Core code editor controller (`initializeCodeEditor`) with live iframe preview, incomplete draft auto-save, fullscreen editor, line numbers, find/replace, jump-to-line, and single-file download.
- `js/app.js` — Application bootstrap on `DOMContentLoaded` wiring theme toggle, editor open/close, keyboard shortcuts, file upload, and feature initializers.

### Docs
- `docs/AI_START_HERE.md` — Short onboarding pointer telling AI assistants to run `brain.py brief` first.
- `docs/PLAN_TEMPLATE.md` — Reusable checklist template for multi-step feature plans in `docs/`.

### Vendored AI Brain Kit (`Root/`)
- `Root/README.md` — Documentation, install instructions, and command reference for AI Brain Kit 2.0.
- `Root/install.py` — Installer script that copies `brain/` and the `codebase-brain` skill into a target repo and runs `brain.py init`.
- `Root/install.sh` — POSIX shell wrapper that forwards arguments to `Root/install.py`.
- `Root/brain/brain.py` — Pure Python 3 stdlib CLI powering indexing, BM25 context search, symbol lookup, impact analysis, test output compression, secret scanning, and audits.
- `Root/brain/selftest.py` — Self-test suite verifying all `brain.py` commands and git hooks in a temporary throw-away repo.
- `Root/brain/templates/AI_GUIDE.md` — Template used by `brain.py init` to scaffold a project's `AI_GUIDE.md`.
- `Root/brain/templates/AI_START_HERE.md` — Template used by `brain.py init` to scaffold `docs/AI_START_HERE.md`.
- `Root/brain/templates/LESSONS.md` — Template used by `brain.py init` to scaffold `docs/LESSONS.md`.
- `Root/brain/templates/PLAN_TEMPLATE.md` — Template used by `brain.py init` to scaffold `docs/PLAN_TEMPLATE.md`.
- `Root/skill/codebase-brain/SKILL.md` — Skill definition teaching AI assistants how to set up and operate the codebase brain.
- `Root/skill/codebase-brain/references/prompts.md` — Copy-paste prompt snippets for onboarding, resuming, and maintaining the brain.
- `Root/skill/codebase-brain/references/working-method.md` — Reference explaining the step-by-step plan/rebase/test/deliver engineering loop.
