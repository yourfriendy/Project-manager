# AI_GUIDE.md - read this FIRST (written for AI assistants and new people)

You are working on **Project-manager**. This file tells you where things are and how work is done here, so you do not have to explore. **Every token and every minute counts.**

## Project in 10 lines
- **What it is:** A zero-build, modular static browser HTML/CSS/JS code playground and project manager (`index.html`, `css/styles.css`, `js/*.js`) with live preview, fullscreen editor (find/replace, jump-to-line, undo/redo), GitHub repo sync, Telegram Bot export, JSON backup/import, and PWA Webapp ZIP packaging via JSZip.
- **Who uses / owns it:** Owned by `Yourfriendy`; designed for solo web/mobile-browser coding and managing small HTML/CSS/JS projects locally in `localStorage`.
- **Main folders:** `index.html` (entry point), `css/` (styles), `js/` (9 modular scripts), `brain/` and `docs/` (installed AI Brain Kit 2.0), `Root/` (vendored AI Brain Kit 2.0 installer).
- **How to run it:** Open `index.html` directly in any modern browser or serve statically with `python3 -m http.server 8000`.
- **How to verify / test it:** `python3 brain/brain.py check` (runs JS syntax checks via `node --check`, STRUCTURE check, secret scan) and `python3 brain/brain.py audit`.
- **How it is deployed:** Hosted via GitHub Pages from `main` (`/`) at `https://yourfriendy.github.io/Project-manager/`. Never commit GitHub PATs or Telegram bot tokens (the app stores them in browser `localStorage`).
- **3 things that surprise newcomers:**
  1. Scripts load via ordered `<script defer>` tags (not ES modules) so the app works both on GitHub Pages and when opened directly via `file://`.
  2. `js/editor-template.js` injects the editor markup into `#editorModal` lazily on first open; `js/editor.js` scopes its DOM queries to `editorRoot`.
  3. All user projects and integration credentials stay client-side in `localStorage` (`codePlaygroundProjects`, `codePlaygroundIncompleteProjects`, `codePlaygroundTheme`, `githubConfig`, `telegramConfig`).

## 0a. WORKING METHOD - do exactly like this (the loop every AI and person follows)
1. **Plan first, in a file.** Big work gets a checklist plan in `docs/` (copy `docs/PLAN_TEMPLATE.md`). A new chat resumes from the plan: the first unchecked box is the next step. Tick it when done; add a Notes line and a log line.
2. **Be on the latest base:** `git fetch origin && git rebase origin/<main>` at the start of every task, before every commit and before every push. Never push from a stale base. Never force-push shared branches. If a push is rejected, stop and tell the owner.
3. **Research, then build.** Facts, formulas, tables, API behaviour: verify in at least two independent sources and record the links in the plan Notes. Do not invent data from memory.
4. **Definition of done for each step:** the code in its own file; a test that would fail if the feature broke; the build/syntax command passes; for UI, a screenshot at phone width that you actually LOOKED at; `STRUCTURE.md` updated; changelog line added; `python3 brain/brain.py check` passes.
5. **Wire every new feature in ALL the places it must appear** (menu/registry/router/docs/help text). List those places in section 4 so nobody forgets one.
6. **Push live after each finished backend step** (commit with attribution, rebase, push, verify with `git ls-remote`), then start the next step.
7. **Visible UI changes: show first, push after approval.** Build it, test it, send screenshots, commit locally, WAIT for the owner to say push.
8. **Decisions that belong to the owner** (tone, which events, which school/rule, pricing, wording) go in the plan under "Owner decisions pending". Do the work that does not depend on them, park the rest, say so plainly.
9. **Keep replies short:** what changed, what could not be verified, what the owner must decide. Say when you start and when a step is live.

## 0. Token-saver rules (the brain enforces most of them)
1. **Start with `python3 brain/brain.py brief "<task>"`** (~600 tokens) instead of reading this file and STRUCTURE.md whole (usually 10-50k tokens). Read one section only: `guide <section>`; one folder only: `map <DIR>`.
2. **Find by meaning:** `ctx "<task>"` -> best files, symbols, tests, lessons. **Find by name:** `find NAME`. **See a file cheaply:** `outline FILE`. **Read one symbol:** `show NAME`. Read ranges, never whole files.
3. **Before changing a symbol:** `impact NAME` (callers, importers, tests, blast radius). **After:** `tests-for FILE`, then `check --changed`.
4. **Run builds/tests through `run "<cmd>"`**: you get failures + summary only (full log is saved, grep it). Never paste a 400-line passing log into the chat.
5. Never read generated or built files (bundles, `dist/`, `build/`, minified, lockfiles).
6. Edit with exact small replacements. Do not rewrite whole files or re-paste big blocks. One build at the end, not after every edit.
7. **Terse output:** no narration ("let me check..."), no recap of what you just did, no asking permission for obvious steps, code/diff first. Final reply = what changed / what could not be verified / what the owner must decide.
8. Do not spawn sub-agents or search the web for things this file already answers. Ambiguous and cheap to redo: pick the most reasonable reading and say which; ask only for expensive or irreversible choices.
9. Whenever you add/rename/move/delete a file or add a feature, update `STRUCTURE.md` in the same change (`diff` lists new files not yet described; the pre-commit hook enforces it).
10. Something cost you time? `learn "..." --ref file`. Work unfinished? `handoff "state"`. Done? one changelog line in section 7 + `check`.

## 1. Architecture in 10 lines
- **Entry & Styling:** `index.html` loads `css/styles.css`, CDN `JSZip 3.10.1`, and 9 ordered `js/*.js` scripts with `defer`.
- **Persistence (`js/storage.js`):** Wraps `localStorage` for saved projects, theme preference, GitHub config, and Telegram config.
- **Shared UI (`js/ui.js`):** Handles dark/light theme application (`applyTheme`), modal visibility (`showModal`/`hideModal`), HTML escaping (`escapeHtml`), combined HTML generation (`generateCombinedHTML`), and new-tab preview (`openProjectInNewTab`).
- **Project Dashboard (`js/projects.js`):** Renders project cards (`renderProjectCards`) and handles JSON backup import/export (`initProjectImportExport`).
- **Code Editor (`js/editor-template.js`, `js/editor.js`):** Lazily injects editor HTML into `#editorModal` and runs `initializeCodeEditor` for live preview, incomplete drafts, fullscreen editor, line numbers, find/replace, jump-to-line, and single-file download.
- **Integrations:** `js/github-sync.js` (GitHub Contents API push/pull), `js/telegram.js` (Telegram Bot API export), `js/webapp-packager.js` (JSZip PWA `.zip` export).
- **Bootstrap (`js/app.js`):** Wires `DOMContentLoaded`, `openEditor`/`closeEditor`, global keyboard shortcuts, `beforeunload` draft save, and file upload.

## 2. Router - "if the request is about X, go to Y"
| The request is about | Start in (files) | Symbols to search |
|---|---|---|
| Storage / localStorage keys / configs | `js/storage.js` | `getProjects`, `saveProjects`, `getGitHubConfig`, `getTelegramConfig` |
| Theme / modals / combined HTML / new-tab preview | `js/ui.js` | `applyTheme`, `showModal`, `generateCombinedHTML`, `openProjectInNewTab` |
| Project cards / add / delete / JSON import-export | `js/projects.js`, `index.html` | `renderProjectCards`, `initProjectImportExport` |
| Code editor / live preview / drafts / fullscreen / find-replace | `js/editor.js`, `js/editor-template.js` | `initializeCodeEditor`, `updatePreview`, `performFind`, `openFullscreenEditor` |
| GitHub setup / push / pull / sync modal | `js/github-sync.js`, `index.html` | `initGitHubSync`, `githubApiRequest`, `pushProjectToGithub`, `pullProjectFromGithub` |
| Telegram setup / export single or all projects | `js/telegram.js`, `js/editor.js` | `initTelegram`, `sendToTelegram` |
| Make Webapp / PWA ZIP export / app icon | `js/webapp-packager.js`, `index.html` | `initWebappPackager`, `confirmMakeWebapp` |
| App bootstrap / editor modal lifecycle / keyboard shortcuts | `js/app.js` | `openEditor`, `closeEditor` |
| Styling / dark-light theme CSS / responsive layout | `css/styles.css` | `projectCardsGrid`, `editorModal` |
| AI Brain tooling / installer / skill | `Root/install.py`, `Root/brain/brain.py` | `DEFAULT_CFG`, `index_file` |

## 3. Commands
| What | Command |
|---|---|
| Session start (rules + project + status + handoff [+ task context]) | `python3 brain/brain.py brief "task"` |
| Context for a task / find a symbol / outline / read a symbol | `ctx "task"` / `find NAME` / `outline FILE` / `show NAME` |
| Who uses it? Which tests? | `impact NAME` / `tests-for FILE` |
| Run something, see only failures | `run "<cmd>"` |
| What did I change? | `diff` (`--hunks`) |
| Everything (index, structure, secrets, build, syntax, tests; `--changed` = only relevant tests) | `check [--changed]` |
| Keep memory true | `learn "..." --ref x` / `audit` / `handoff "note"` / `structure --draft` |
| One-file inventory of the whole project | `inventory` -> `docs/ALL_FEATURES.md` |
(all start with `python3 brain/brain.py`)
| Run app locally | `python3 -m http.server 8000` then open `http://localhost:8000/` |
| Syntax check all JS modules | `sh -c 'for f in js/*.js; do node --check "$f" || exit 1; done'` |

## 4. Rules and gotchas (learned the hard way - add one line each time something cost you time)
- Generated files (never hand-edit): `symbols.idx`, the `AUTO:START..AUTO:END` block in `AI_GUIDE.md`, and `brain/.cache/*`.
- Places a new feature must be registered: header button in `index.html` (`#mainHeader`), modal markup in `index.html`, JS module in `js/` + `<script defer>` tag in `index.html`, initializer call in `js/app.js`, keyboard shortcut in `#shortcutsModal` if bound, `STRUCTURE.md`, and `AI_GUIDE.md` Router.
- Naming / numbering / ordering conventions: Script order in `index.html` matters (`storage.js` -> `ui.js` -> `editor-template.js` -> feature modules -> `editor.js` -> `app.js`). `localStorage` keys use `codePlayground*` or `*Config`.
- Things that look wrong but are intentional: `Root/` is the vendored AI Brain Kit 2.0 installer folder kept in the repo; `js/editor.js` is initialized lazily on first `openEditor()` call.

## 5. Deliver
- Push to `main` on `Yourfriendy/Project-manager` after `python3 brain/brain.py check` and `python3 brain/brain.py audit` pass.
- GitHub Pages serves `main` (`/`) at `https://yourfriendy.github.io/Project-manager/`.

## 6. Keeping this file alive
- `python3 brain/brain.py index` rewrites the AUTO block below and `symbols.idx`. The git pre-commit hook (`python3 brain/brain.py hooks`, once per clone) does it on every commit and blocks a commit when STRUCTURE.md is stale.
- The hand-written parts change only when behaviour or workflow changes. After every task add one changelog line.

## 7. State and changelog (newest last; keep it to ~25 lines, merge old ones)
- Project-manager brain installed.
- Refactored monolithic `Project_manager_new_virtion.html` into structured `index.html`, `css/styles.css`, and 9 modular `js/*.js` files; configured JS syntax check and GitHub Pages hosting.

- Redesigned UI into Obsidian/Porcelain studio workspace with search/sort, live stats, starter templates, language badges, and responsive preview viewport switcher.

## 8. Auto-generated map (do not edit)
<!-- AUTO:START (rewritten by `python3 brain/brain.py index`; keep this block small) -->
_2026-12-08: 52 files, 8,013 lines, 291 symbols. Biggest areas:_

| Area | Files | Lines |
|---|---:|---:|
| `js` | 9 | 2,270 |
| `Root` | 12 | 1,609 |
| `brain` | 7 | 1,501 |
| `css` | 1 | 1,491 |
| `(root)` | 13 | 950 |
| `.claude` | 3 | 91 |
| `docs` | 3 | 50 |
| `.cursor` | 1 | 17 |
| `.github` | 1 | 13 |
| `.windsurf` | 1 | 13 |
| `.githooks` | 1 | 8 |
<!-- AUTO:END -->
