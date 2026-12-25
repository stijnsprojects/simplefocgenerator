# SimpleFOCGenerator

Source files of the SimpleFOCGenerator — a browser-based code generator for the [SimpleFOC](https://docs.simplefoc.com) Arduino library.

**Live site:** https://stijnsprojects.github.io/simplefocgenerator/

## Repository layout

| Path | What it is |
|---|---|
| `sveltekit/` | SimpleFOCGenerator — SvelteKit + Vite static build. Served at the site root. |
| `sveltekit/src-tauri/` | Tauri wrapper that packages SimpleFOCGenerator as an offline Windows `.exe`. |
| `sveltekit/src/lib/codegen.js` | The shared code generator (used by the site and the MCP server). |
| `v1/` | SimpleFOCGenerator V1 (previous version) — the old vanilla HTML/CSS/JS site. Served at `/v1/`. |
| `mcp/` | MCP server that exposes SimpleFOCGenerator as a tool for AI assistants (`generate_simplefoc_code`). Published on npm as [`simplefocgenerator-mcp`](https://www.npmjs.com/package/simplefocgenerator-mcp) and listed in the official MCP Registry as `io.github.stijnsprojects/simplefocgenerator`. |
| `mcp/PUBLISHING.md` | How the MCP server is released to npm and listed in the official MCP registry, plus attribution and authentication rules. |
| `AGENTS.md` | Guide for AI assistants working in this repository (identity/attribution rules, release steps, pitfalls). |
| `.github/copilot-instructions.md` | GitHub Copilot repo instructions (points to `AGENTS.md` and the non-negotiable rules). |
| `release/` | Built offline executable (`SimpleFOCGenerator.exe`); copied to the site root by the deploy workflow. |
| `.github/workflows/deploy.yml` | Builds the site and publishes it, `v1/` and the EXE to the `gh-pages` branch. |
| `.github/workflows/publish-mcp.yml` | Publishes `mcp/` to npm when a `mcp-v*` tag is pushed (see `mcp/PUBLISHING.md`). |
| `THIRD-PARTY-NOTICES.md` | Licenses of the bundled third-party software (Roboto, highlight.js, Svelte, Tauri/Rust crates). |

AI assistants can discover SimpleFOCGenerator through [llms.txt](https://stijnsprojects.github.io/simplefocgenerator/llms.txt) or the MCP server in [`mcp/`](./mcp/README.md) (npm: `npx -y simplefocgenerator-mcp`).

See [BUILD-NOTES.md](./BUILD-NOTES.md) for build and deployment instructions.
