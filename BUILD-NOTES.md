# Build & Deploy Notes

## URLs

| What | URL |
|---|---|
| SimpleFOCGenerator (root) | `https://stijnsprojects.github.io/simplefocgenerator/` |
| V1 site | `https://stijnsprojects.github.io/simplefocgenerator/v1/` |
| Offline EXE | `https://stijnsprojects.github.io/simplefocgenerator/SimpleFOCGenerator.exe` |
| V1 offline ZIP | `https://stijnsprojects.github.io/simplefocgenerator/v1/SimpleFOCGenerator.zip` |

The site is published from the `gh-pages` branch by `.github/workflows/deploy.yml`
(push to `main`).

### One-time GitHub Pages setting

GitHub Pages must serve the **`gh-pages` branch / root folder**
(Settings → Pages → Source → "Deploy from a branch" → `gh-pages` → `/ (root)`).
The legacy `main` / root deploy used for V1 no longer works because the repository root
now holds the sources (`sveltekit/`, `v1/`), not the built site.

The workflow copies:

- `sveltekit/build/*` → site root (SimpleFOCGenerator)
- `v1/*` → site `/v1/` (SimpleFOCGenerator V1 + its ZIP download)
- `release/SimpleFOCGenerator.exe` → site root (offline download)
- `THIRD-PARTY-NOTICES.md` → site root
- `.nojekyll` → site root (required so `_app/` is not hidden by Jekyll)

## What to run when you change something

GitHub Actions compiles the website for you on every push to `main` (`npm ci` + `npm run build`).
You do **not** need to build or commit `sveltekit/build/` — it is git-ignored.

| What you changed | Before pushing |
|---|---|
| `sveltekit/src/**` or `sveltekit/static/**` | Push as-is (Actions builds the site). Also run `npm run build:exe` and commit `release/SimpleFOCGenerator.exe`, otherwise the offline download is stale (the workflow shows a warning if it is). |
| `sveltekit/src-tauri/**` (EXE wrapper) | `npm run build:exe` and commit `release/SimpleFOCGenerator.exe` |
| `sveltekit/src/lib/codegen.js` | Run `npm run sync:codegen` in `mcp/` so the MCP server uses the same logic |
| `mcp/**` | Nothing for the site. To release the npm package, bump the version in `mcp/package.json` + `mcp/server.json` and push a `mcp-vX.Y.Z` tag (see `mcp/PUBLISHING.md`) |
| `v1/**` | Rebuild `v1/SimpleFOCGenerator.zip` (see the SimpleFOCGenerator V1 section below) |
| docs / workflow only | nothing |

The workflow does not build the EXE (that would need Rust + Windows/macOS build hosts); the EXE is built locally and committed to `release/`.

## Online build

```powershell
cd sveltekit
npm ci
npm run build
# Output: sveltekit/build/ (asset URLs prefixed with /simplefocgenerator)
```

The base path comes from `svelte.config.js`:

```js
base: process.env.BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '/simplefocgenerator' : '')
```

If the site ever moves to a different repository/subpath, update that value and the URLs
in `sveltekit/src/routes/components/Header.svelte`.

## Offline build (Windows EXE, Tauri)

SimpleFOCGenerator is packaged as a small portable executable with [Tauri 2](https://tauri.app)
(the frontend is embedded in the EXE; the UI runs in the built-in WebView2 runtime).

### Prerequisites

- Rust (stable, MSVC toolchain) — `rustup`
- Visual Studio Build Tools with the C++ workload
- WebView2 runtime (preinstalled on Windows 10/11)

### Build

```powershell
cd sveltekit
npm ci
npm run build:exe
# 1. builds the frontend with BASE_PATH='' (needed so assets load from the app root)
# 2. cargo build --release --manifest-path src-tauri/Cargo.toml
# 3. copies src-tauri/target/release/simplefocgenerator.exe -> ../release/SimpleFOCGenerator.exe
```

Run the result from `release/SimpleFOCGenerator.exe`. It has no installer and needs no
network connection.

Notes:

- `sveltekit/src-tauri/tauri.conf.json` points `frontendDist` at `../build`, so the
  desktop build must be run with `npm run build:desktop` (i.e. `BASE_PATH=''`) before
  compiling Rust. `npm run build:exe` does this for you.
- External links (docs, GitHub, YouTube, PayPal) are opened in the system browser by the
  `on_navigation` handler in `src-tauri/src/main.rs`. The feedback form cannot post to
  Formspree offline and says so when clicked.
- App icons live in `src-tauri/icons/` and are generated from `v1/images/logo.png`.
- The EXE is intentionally **not** inside `sveltekit/static/` — otherwise Vite would embed
  a copy of the EXE inside the site build (and inside the EXE itself).

## SimpleFOCGenerator V1 (previous version, `v1/`)

V1 is plain HTML/CSS/JS, served from `/v1/`.

- Update `v1/index.html` / `v1/scripts.js` / `v1/style.css` directly.
- Rebuild its offline download ZIP from the current files (do **not** include the ZIP itself):

```powershell
cd v1
Remove-Item SimpleFOCGenerator.zip -ErrorAction SilentlyContinue
Compress-Archive -Path index.html,scripts.js,style.css,site.webmanifest,browserconfig.xml,images `
  -DestinationPath SimpleFOCGenerator.zip -CompressionLevel Optimal
```

SimpleFOCGenerator V1 links back to SimpleFOCGenerator at `https://stijnsprojects.github.io/simplefocgenerator/`.

## MCP server (`mcp/`)

`mcp/` is a stdio [Model Context Protocol](https://modelcontextprotocol.io) server that exposes the
generator as the tool `generate_simplefoc_code`. It shares the site's code generation logic: the
canonical file is `sveltekit/src/lib/codegen.js`, and `mcp/lib/codegen.js` is a synced copy.

Published as [`simplefocgenerator-mcp`](https://www.npmjs.com/package/simplefocgenerator-mcp) on
npm (run with `npx -y simplefocgenerator-mcp`) and listed in the official MCP Registry as
`io.github.stijnsprojects/simplefocgenerator`. Releases `1.0.1` and `1.0.2` were published by
`.github/workflows/publish-mcp.yml` via Trusted Publishing (provenance attached); `1.0.0` was the
manual first publish. `mcp/server.js` reports the version from `package.json`.

```powershell
cd mcp
npm install
npm run sync:codegen     # after changing sveltekit/src/lib/codegen.js
npm start                # node server.js (stdio)
npm run smoke            # stdio smoke test of the local server
npm run check:release    # verify package.json, server.json and synced codegen before a release
```

Discovery for AI assistants:

- repo root `.vscode/mcp.json` (VS Code) and `.mcp.json` (Claude Code) — run the checkout locally
- `sveltekit/static/llms.txt` → served at `/simplefocgenerator/llms.txt` (linked from the site footer)
- `sveltekit/static/mcp.json` → machine-readable server descriptor
- npm package page and `mcp/server.json` → manifest for the official MCP registry

See `mcp/README.md` for client configuration snippets and `mcp/PUBLISHING.md` for the npm
release process: releasing a new version, Trusted Publishing via `.github/workflows/publish-mcp.yml`
(triggered by `mcp-v*` tags), the MCP Registry steps, and the attribution/authentication rules
for AI assistants. The website build picks up `llms.txt` / `mcp.json` automatically because they
live in `sveltekit/static/` (a push to `main` redeploys the site).

## Third-party licenses

The built site/EXE bundle **Svelte** (MIT) and **highlight.js** (BSD-3-Clause) and self-host
the **Roboto** font (Apache-2.0). Their notices live in `THIRD-PARTY-NOTICES.md`; the site
links to a copy in `sveltekit/static/THIRD-PARTY-NOTICES.txt`. Update both if dependencies
change (the texts are in `sveltekit/node_modules/<pkg>/LICENSE*`).

The offline EXE additionally embeds **Tauri** and the Rust crates from `Cargo.lock`; their
names, licenses and license texts are in `sveltekit/static/THIRD-PARTY-NOTICES-RUST.txt`
(linked from the site footer). Regenerate it after dependency updates from
`cargo metadata --manifest-path src-tauri/Cargo.toml --format-version 1` plus the license
files in `~/.cargo/registry/src/*/<crate>-<version>/`.

V1 (`v1/`) bundles no third-party code (Roboto is loaded from Google Fonts at runtime, not
redistributed).

Roboto files are in `sveltekit/src/fonts/` (latin + latin-ext woff2, variable weight).

## Local development

```powershell
cd sveltekit
npm run dev          # dev server with hot reload
npm run preview      # preview the production build
```

## Troubleshooting

### "Page not found" or missing assets on GitHub Pages
- Make sure `BASE_PATH` is `/simplefocgenerator` (or whatever the repo name is)
- Check that the published site includes `.nojekyll` (otherwise `_app/` is filtered out by Jekyll)
- Make sure Pages is configured to serve the `gh-pages` branch

### EXE: blank page or broken assets
- It was built without `build:desktop` — run `npm run build:exe` (not `cargo build` alone)
- `build/index.html` must reference `/_app/...` and `/images/...` (not `/simplefocgenerator/...`)

### Syntax highlighting stopped working
- `highlight.js` is imported as a dependency. If it's missing, run `npm install`
- The `$effect` in `CodeOutput.svelte` uses `hljs.highlight(text, { language: 'cpp' })`. If highlighting breaks after interactions, make sure it's not using the deprecated `highlightElement` API

### Radio button deselect not working
- Deselection uses `onclick` (not `onchange`) with logic like `s.value === id ? null : id`
- Make sure the store setter function accepts `null` (e.g., `setMotorType(type: MotorType | null)`)

### State not reactive after import
- The store uses Svelte 5 `$state`. `Object.assign(state, importedData)` triggers reactivity because the proxy intercepts property sets
- If imported values don't appear, check that the JSON keys exactly match the `GeneratorState` interface field names

### Dark mode toggle doesn't update slider position
- The slider uses `:global(.dark)` CSS selectors because `.dark` is on `<html>`, not the component
- The theme store calls `document.documentElement.classList.toggle('dark', isDark)` — make sure this runs
- Check localStorage for `theme` key — clear it to reset
