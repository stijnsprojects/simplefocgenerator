# AI assistant guide — SimpleFOCGenerator

This file is for AI assistants (GitHub Copilot, Claude, Cursor, …) working in this repository.
Read it before changing code, committing, pushing, or publishing anything. The detailed MCP
release guide is [`mcp/PUBLISHING.md`](./mcp/PUBLISHING.md).

## Project at a glance

| Path | What it is |
|---|---|
| `sveltekit/` | SimpleFOCGenerator website (SvelteKit static build) and `src-tauri/` offline `.exe` wrapper |
| `sveltekit/src/lib/codegen.js` | Canonical SimpleFOC code generator (shared by site and MCP server) |
| `v1/` | Old vanilla HTML/CSS/JS version, served at `/v1/` |
| `mcp/` | MCP server (`generate_simplefoc_code`), published on npm as `simplefocgenerator-mcp` |
| `release/SimpleFOCGenerator.exe` | Built offline app, committed, copied to the site by the deploy workflow |
| `.github/workflows/deploy.yml` | Builds the site and deploys `main`, `v1/`, the EXE to `gh-pages` |
| `.github/workflows/publish-mcp.yml` | Publishes `mcp/` to npm on `mcp-v*` tags via Trusted Publishing (OIDC) |

Docs: [`README.md`](./README.md) (layout), [`BUILD-NOTES.md`](./BUILD-NOTES.md) (build/deploy),
[`mcp/README.md`](./mcp/README.md) (MCP server usage), [`mcp/PUBLISHING.md`](./mcp/PUBLISHING.md)
(releases, auth, troubleshooting).

## Hard rules

### 1. Sole contributor: Stijns Projects — never add AI attribution

The owner is **Stijns Projects**. AI assistants are tools, not contributors.

- Commits, tags, PRs and issues must be authored/committed by
  `Stijns Projects <111092317+stijnsprojects@users.noreply.github.com>` only.
- **NEVER add `Co-authored-by:` trailers** (including the Copilot one), "Co-authored-by: Copilot",
  "Generated with Copilot", "Signed-off-by" for an AI, or any other AI attribution to commit
  messages, PR descriptions, issues, comments or docs.
- When committing from a script, write the message to a temporary file and use
  `git commit -F <file>`; then verify `git log -1 --format='%an <%ae> | %cn <%ce>'`.
- Do not rewrite history. An old 2024 commit is by `scarelsb <Stijn.Carelsbergh@UGent.be>`
  (GitHub account `stijncarelsbergh`); that is history and stays as is.

### 2. Verify the GitHub identity before every git/gh action

Two GitHub accounts are stored in the `gh` CLI: `stijnsprojects` (correct) and
`stijncarelsbergh` (wrong). Check before pushing:

- `gh auth status` → the **active account must be `stijnsprojects`**. If not:
  `gh auth switch -u stijnsprojects`.
- `git config user.name` → `Stijns Projects`;
  `git config user.email` → `111092317+stijnsprojects@users.noreply.github.com`.
- Git credential username for github.com must be `stijnsprojects`
  (`git credential fill` with `protocol=https`, `host=github.com`; never print the password).
- Remote is `https://github.com/stijnsprojects/simplefocgenerator.git`.

### 3. Work in this repository only — never publish from copies

- This checkout is the single source of truth. Do not create clones/copies of the repo in other
  folders and never run `npm publish` or `mcp-publisher` from one.
- The npm package is built and published by GitHub Actions from the pushed `mcp-v*` tag of this
  repository.
- To test the published package "like a user", run `npx -y simplefocgenerator-mcp` from any empty
  temp directory (no clone needed) or `npm run smoke:published` in `mcp/`.

### 4. Never commit secrets or build clutter

Already in `.gitignore` — keep them out of git: `node_modules/`, `sveltekit/build/`,
`sveltekit/.svelte-kit/`, `sveltekit/src-tauri/target/` (over 1 GB!), `sveltekit/src-tauri/gen/`,
`offline-test/`, `*.log`, `.npmrc`, `.env`, `.env.*`, `*.tgz`, `/todo`.

Also never commit: temp scripts/probes, the downloaded `mcp-publisher.exe`, auth files such as
`%USERPROFILE%\.config\mcp-publisher\token.json`, tokens or credentials of any kind. Never print
a token in output or chat. Stage files explicitly (`git add <files>`) instead of `git add -A`, and
check `git status --short` before committing.

### 5. Codegen is generated — edit the canonical file

`mcp/lib/codegen.js` is a copy of `sveltekit/src/lib/codegen.js` made by `npm run sync:codegen` in
`mcp/` (also run automatically by `prepack`). Edit only `sveltekit/src/lib/codegen.js`, then sync.
`mcp/server.js` reads its version from `mcp/package.json` (since 1.0.2); never hardcode it.

## Releasing a new MCP version (summary)

The package `simplefocgenerator-mcp` is published on npm and listed in the official MCP Registry
as `io.github.stijnsprojects/simplefocgenerator`. Full details: [`mcp/PUBLISHING.md`](./mcp/PUBLISHING.md).

1. Bump version `X.Y.Z`: in `mcp/` run `npm version patch --no-git-tag-version` (updates
   `package.json` + lockfile), and set the same version in `mcp/server.json` — both the top-level
   `version` and `packages[0].version`.
2. `cd mcp` → `npm run check:release` and `npm run smoke`.
3. Verify identity (Hard rule 2). Commit `mcp/` as `simplefocgenerator-mcp X.Y.Z` (no AI
   trailers), push `main`.
4. `git tag mcp-vX.Y.Z` and `git push origin mcp-vX.Y.Z` — this starts the publish workflow.
5. Watch it: `gh run list --workflow=publish-mcp.yml` / `gh run watch <id> --exit-status`. Steps:
   `npm ci` → `check-release.mjs X.Y.Z` → `npm pack --dry-run` → `npm publish` (Trusted
   Publishing via OIDC, provenance attached; no npm token or OTP).
6. Wait until the version appears on npm (npm says "being processed and may take a few minutes",
   ~2 min in practice). Poll `https://registry.npmjs.org/simplefocgenerator-mcp` directly. If `npx`
   reports `ETARGET No matching version found`, run `npm cache clean --force` and retry.
7. Verify: `npm view simplefocgenerator-mcp version gitHead dist.attestations.provenance.predicateType`
   (`gitHead` = release commit) and `npm run smoke:published -- X.Y.Z` → `SMOKE TEST PASSED`.
8. Update the MCP Registry from `mcp/`: `mcp-publisher.exe login github` (device flow, see Auth),
   `mcp-publisher.exe validate`, `mcp-publisher.exe publish`. Verify with
   `https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.stijnsprojects/simplefocgenerator`.

Never reuse a published version (npm versions are immutable). Do not run `npm publish` manually
unless explicitly asked — the workflow handles it. If the user has changed files in `sveltekit/`,
a push to `main` also redeploys the site (including `sveltekit/static/llms.txt` and `mcp.json`).

## Authentication: what you can do and when to ask the user

- **npm CLI**: `npm whoami` should print `stijnsprojects`. If npm is logged out / returns
  `ENEEDAUTH`/`E401` / asks for login, **ask the user to run `npm login`** and complete 2FA — you
  cannot type passwords or 2FA codes. The npm setting "Require two-factor authentication and
  disallow tokens" is enabled; it does not block Trusted Publishing (OIDC).
- **MCP Registry**: `mcp-publisher` is NOT an npm package; download the Windows binary into a temp
  folder (snippet in `mcp/PUBLISHING.md`) and delete the temp folder afterwards. Its login token is
  short-lived; if `publish` says `registry token expired`, log in again immediately before
  publishing. `gh auth token` is a `gho_` OAuth token and is **rejected** by the registry — do
  not try to pipe it in; use the device flow or ask the user for a `ghp_`/`github_pat_` PAT.
- **Device flow (ask the user)**: start `mcp-publisher.exe login github`, it prints
  `https://github.com/login/device` and a code. Ask the user (use the `ask_user` tool) to open the
  URL, sign in as `stijnsprojects`, enter the code and authorize. Wait for
  `✓ Successfully logged in`, then run `publish`.

## Pitfalls learned (do not repeat these)

- **`npm publish --dry-run` fails when the version already exists** on npm
  (`You cannot publish over the previously published versions`). Use `npm pack --dry-run` to
  verify the tarball; the workflow already does this.
- **Trusted Publishing workflow must not set `registry-url` or `NODE_AUTH_TOKEN`** on
  `actions/setup-node`: setup-node then writes `_authToken=${NODE_AUTH_TOKEN}`, npm tries token
  auth instead of the OIDC exchange and fails with `ENEEDAUTH`.
- **Node 24 on Windows throws `spawn EINVAL`** when spawning `npx.cmd`. Go through
  `cmd.exe /d /s /c` (as `mcp/scripts/smoke-test.mjs` does) or just run `npm run smoke:published`.
- **`prepack`/`sync:codegen` can rewrite `mcp/lib/codegen.js` with CRLF** on Windows
  (`core.autocrlf=true`), showing it as modified with no real diff. Check with
  `git diff --ignore-space-at-eol` and restore with `git checkout -- mcp/lib/codegen.js`.
- **MCP Registry metadata rules**: `description` max 100 characters; `package.json` `mcpName`
  must equal `server.json` `name`; `package.json`, `server.json` (both version fields) and the tag
  must match — `scripts/check-release.mjs` enforces all of this.
- **`0.0.0-stage` version on npmjs.com**: placeholder created by `npm stage publish` on a package
  that does not exist yet; harmless. Can be removed within 72 h with the owner's 2FA via
  `npm unpublish simplefocgenerator-mcp@0.0.0-stage` (ask the user).
- **MCP Registry keeps older versions** in its search API; the newly published version is the
  latest entry, not the only one.
- **Registry can lag behind the workflow**: the publish step can be green while npm still returns
  the old version for a minute or two; poll the registry before concluding it failed.
- **No test framework**: validate codegen/server changes with `npm run smoke` in `mcp/` and
  `npm run check:release` for release metadata; site-only changes are built by `deploy.yml`.
