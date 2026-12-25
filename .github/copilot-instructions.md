# GitHub Copilot instructions for SimpleFOCGenerator

Before git, npm or release work read `AGENTS.md` (full playbook) and, for publishing,
`mcp/PUBLISHING.md`. Essential rules:

## Attribution — the owner is the sole contributor

- The repository owner is **Stijns Projects** (`stijnsprojects`). Never appear as a contributor.
- **Never add `Co-authored-by:` trailers**, "Co-authored-by: Copilot", "Generated with Copilot" or
  any AI attribution to commits, PRs, issues, comments or docs. Commit messages are plain
  (subject like `simplefocgenerator-mcp 1.0.2` + optional bullets). Use `git commit -F <file>`
  from scripts and verify with `git log -1 --format='%an <%ae> | %cn <%ce>'`.
- Before any commit/push check the identity: `gh auth status` must show the **active** account
  `stijnsprojects` (if it is `stijncarelsbergh`, run `gh auth switch -u stijnsprojects`), and
  `git config user.name` = `Stijns Projects`,
  `git config user.email` = `111092317+stijnsprojects@users.noreply.github.com`.
- Never rewrite history (an old commit by `stijncarelsbergh` / `scarelsb` is history).

## Repository hygiene

- Work only in this repository. Never publish or copy the repo to scratch folders/clones; the
  npm package is built by GitHub Actions from a pushed `mcp-v*` tag. Test the published package
  with `npx -y simplefocgenerator-mcp` or `npm run smoke:published` in `mcp/`.
- Never commit secrets/tokens, `.npmrc`, `.env*`, `*.tgz`, `node_modules/`, `build/`,
  `.svelte-kit/`, `src-tauri/target/` (1 GB), temp scripts, the `mcp-publisher` binary or
  `~/.config/mcp-publisher/token.json`. Never print tokens. Stage explicit files, check
  `git status --short` before committing.
- `mcp/lib/codegen.js` is generated from `sveltekit/src/lib/codegen.js` — edit the canonical file
  and run `npm run sync:codegen` in `mcp/`.

## Releasing the MCP server (`simplefocgenerator-mcp`, registry name `io.github.stijnsprojects/simplefocgenerator`)

1. In `mcp/`: `npm version patch --no-git-tag-version`, then set the same version in
   `mcp/server.json` (`version` and `packages[0].version`).
2. `npm run check:release`, `npm run smoke`.
3. Commit `mcp/` as `simplefocgenerator-mcp X.Y.Z` (owner identity, no AI trailer), push `main`.
4. `git tag mcp-vX.Y.Z`, `git push origin mcp-vX.Y.Z` → workflow `publish-mcp.yml` publishes via
   Trusted Publishing (OIDC + provenance). Watch with `gh run watch`.
5. Wait until npm shows the version (poll `https://registry.npmjs.org/simplefocgenerator-mcp`;
   ~2 min). If `npx` says `ETARGET`, `npm cache clean --force`.
6. `npm run smoke:published -- X.Y.Z`; verify `gitHead` and provenance with `npm view`.
7. MCP Registry from `mcp/`: `mcp-publisher.exe login github`, `validate`, `publish`; verify the
   registry API.

Never reuse a published version. Only use `npm pack --dry-run` for verification —
`npm publish --dry-run` fails when the version already exists. Never add `registry-url` /
`NODE_AUTH_TOKEN` to the publish workflow (breaks OIDC).

## Asking the user for authentication

- npm: if `npm whoami` fails or npm asks for login, ask the user to run `npm login` (2FA is
  interactive and cannot be automated). "Require 2FA and disallow tokens" on npmjs.com does not
  block Trusted Publishing.
- MCP Registry: `mcp-publisher` is not an npm package (download the binary to a temp folder,
  delete it afterwards). Its login token expires quickly — log in right before publishing. Use
  the device flow: run `mcp-publisher.exe login github`, then use `ask_user` to ask the user to
  open https://github.com/login/device and enter the code as `stijnsprojects`; wait for
  "Successfully logged in". `gh auth token` (`gho_`) is rejected by the registry — don't pipe it.
