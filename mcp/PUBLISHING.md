# Publishing the MCP server to npm

`mcp/` is published as the public, unscoped npm package **`simplefocgenerator-mcp`**.
Public packages on npmjs.org are free.

| | |
|---|---|
| npm package | [`simplefocgenerator-mcp`](https://www.npmjs.com/package/simplefocgenerator-mcp) |
| MCP Registry name | `io.github.stijnsprojects/simplefocgenerator` |
| Registry manifest | [`server.json`](./server.json) |
| Release workflow | [`.github/workflows/publish-mcp.yml`](../.github/workflows/publish-mcp.yml) |
| Release tag | `mcp-v<version>`, e.g. `mcp-v1.0.2` |
| Tarball contents | `server.js`, `lib/codegen.js`, `server.json`, `README.md`, `package.json` |
| Current published version | `npm view simplefocgenerator-mcp version` |

## Current status

Done for this package (kept below for reference if a new package is ever created):

- npm account `stijnsprojects`, email verified, 2FA enabled.
- `simplefocgenerator-mcp@1.0.0` published manually; `1.0.1` and `1.0.2` published by the
  GitHub Actions workflow with Trusted Publishing (OIDC) and npm provenance.
- npmjs.com → simplefocgenerator-mcp → Settings: Trusted Publishing configured for
  GitHub Actions (`stijnsprojects/simplefocgenerator`, workflow `publish-mcp.yml`,
  **Allow npm publish**) and Publishing access set to **Require two-factor authentication and
  disallow tokens** (trusted publishing keeps working).
- MCP Registry: `io.github.stijnsprojects/simplefocgenerator` listed at versions `1.0.1` and
  `1.0.2`. The registry keeps old versions in its API; the current version is the latest entry.

## Release checklist (every new version)

1. Bump the version in `mcp/package.json` (and lockfile) and in `mcp/server.json`
   (top-level `version` and `packages[0].version`): see [Releasing a new version](#releasing-a-new-version-automatic).
2. `cd mcp` → `npm run check:release` and `npm run smoke`.
3. Check identity and attribution before committing: see
   [Attribution and account identity](#attribution-and-account-identity).
4. Commit `mcp/` as `Stijns Projects` (no AI/co-author trailers), push `main`, then push the tag
   `mcp-v<version>`.
5. Watch the **Publish MCP server to npm** Actions run; wait until the new version appears on
   the npm registry; run `npm run smoke:published -- <version>`.
6. Update the MCP Registry: `mcp-publisher login github` (device flow, ask the user) and
   `mcp-publisher publish` from `mcp/`; verify the registry API entry. See
   [List the server in the official MCP Registry](#list-the-server-in-the-official-mcp-registry).

## What the scripts do

- `npm run sync:codegen` copies `sveltekit/src/lib/codegen.js` to `mcp/lib/codegen.js`.
  `prepack` runs it automatically before every `npm pack` / `npm publish`, so the published
  package always carries the current generator.
- `npm run check:release` verifies that `package.json` and `server.json` agree on the package
  name and version, that `mcpName` matches the `server.json` name, that the registry description
  is at most 100 characters, that the required files exist and that `lib/codegen.js` is in sync
  with `sveltekit/src/lib/codegen.js`. It runs automatically before `npm publish`
  (`prepublishOnly`). Pass a version to also check a release tag:
  `node scripts/check-release.mjs 1.0.2`.
- `npm run smoke` starts the local `server.js` over stdio and checks `initialize`, `tools/list`,
  a full `generate_simplefoc_code` call (BLDC 7 pole pairs, 3PWM, encoder with index, inline
  current sense, angle control with `foc_current`) and the missing-fields path.
- `npm run smoke:published` / `npm run smoke:published -- <version>` does the same against
  `npx -y simplefocgenerator-mcp[@<version>]`, i.e. the package as users get it from npm.
  (On Windows the script goes through `cmd.exe` because Node 24 throws `EINVAL` when spawning
  `npx.cmd` directly.)

## Attribution and account identity

The repository owner is **Stijns Projects** (`stijnsprojects` on GitHub/npm). AI assistants are
tools, not contributors:

- Commits, tags, PRs and issues must be authored by Stijns Projects only. **Never add
  `Co-authored-by:` trailers, "Generated with Copilot", "Co-authored-by: Copilot" or any other
  AI attribution** to commit messages, PRs, issues, comments or docs.
- Commit messages: a short subject (e.g. `simplefocgenerator-mcp 1.0.2`) and optional bullet
  body. When committing from a script, write the message to a temporary file and use
  `git commit -F <file>` so no trailer is appended.
- Verify the identity **before** every commit, push or `gh` action:
  - `gh auth status` → the **active account must be `stijnsprojects`** (if it is
    `stijncarelsbergh`, run `gh auth switch -u stijnsprojects`).
  - `git config user.name` → `Stijns Projects`; `git config user.email` →
    `111092317+stijnsprojects@users.noreply.github.com`.
  - `printf "protocol=https\nhost=github.com\n\n" | git credential fill` → username
    `stijnsprojects` (do not print the password).
- After committing, check `git log -1 --format='%an <%ae> | %cn <%ce>'`.
- Do not rewrite existing history. An old 2024 commit is authored by
  `scarelsb <Stijn.Carelsbergh@UGent.be>` (GitHub account `stijncarelsbergh`); that is history,
  leave it alone.
- Never commit or print tokens/secrets (`gh auth token`, npm tokens, mcp-publisher token).

## Authentication: what the assistant can do and when to ask the user

### npm

- `npm whoami` must print `stijnsprojects`. The npm login lives in the user profile, not in the
  repo.
- If npm returns `ENEEDAUTH`/`E401` or asks for login, **ask the user to run `npm login`** and
  complete 2FA — the assistant cannot type the 2FA code or password.
- Workflow publishes use Trusted Publishing (OIDC, `id-token: write`): no npm token or OTP.
  The npm setting "Require two-factor authentication and disallow tokens" does **not** block
  Trusted Publishing; it only blocks long-lived tokens.
- Never add `registry-url` or `NODE_AUTH_TOKEN` to the publish workflow: `actions/setup-node`
  then writes `_authToken=${NODE_AUTH_TOKEN}` into `.npmrc`, npm tries token auth instead of
  the OIDC exchange and fails with `ENEEDAUTH`. This is why `publish-mcp.yml` has no
  `registry-url`.
- `mcp/server.js` reports the version from `package.json` in `serverInfo` (since 1.0.2); do not
  hardcode a version in `server.js`.

### MCP Registry (`mcp-publisher`)

- `mcp-publisher` is **not** an npm package. Download the Windows binary into a temp folder,
  use it, and delete the temp folder afterwards:

  ```powershell
  $arch = if ([System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture -eq "Arm64") { "arm64" } else { "amd64" }
  $dir = Join-Path $env:TEMP 'mcp-publisher-tools'
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_windows_$arch.tar.gz" -OutFile "$dir\mcp-publisher.tar.gz"
  tar xf "$dir\mcp-publisher.tar.gz" -C $dir mcp-publisher.exe
  Remove-Item "$dir\mcp-publisher.tar.gz"
  ```

- The registry login token is short-lived and stored in
  `%USERPROFILE%\.config\mcp-publisher\token.json` (never commit or print it). If
  `mcp-publisher publish` says `registry token expired`, run the login again immediately before
  publishing.
- `gh auth token` returns a `gho_…` OAuth token, which the registry rejects (`Token exchange
  failed ... Use a personal access token that starts with ghp_ or github_pat_`). Use the device
  flow or ask the user for a classic/fine-grained PAT (`ghp_`/`github_pat_`).
- **Device flow (ask the user):**
  1. Start `mcp-publisher.exe login github` (it runs in the foreground and prints
     `Go to: https://github.com/login/device` and a code like `ABCD-1234`).
  2. Ask the user (with `ask_user` or in chat) to open <https://github.com/login/device>, sign
     in as `stijnsprojects`, enter the code and authorize the application.
  3. Wait for `✓ Successfully logged in`. If the code expires, start the login again.
- Then, from `mcp/`: `mcp-publisher.exe validate` and `mcp-publisher.exe publish` (it verifies
  the npm package + `mcpName` and retries waiting for npm availability up to ~4 minutes).

## One-time setup (already done for this package)

Kept for reference if the package ever needs to be recreated from scratch:

1. **Create an npm account** at <https://www.npmjs.com/signup> and verify your email address
   (publishing is blocked until it is verified).
2. **Enable 2FA** on npmjs.com: Account → Two-factor authentication → enable it for
   authorization and publishing. Direct `npm publish` requires 2FA.
3. **Log in on the command line**: `npm login`, then `npm whoami`.
4. **Confirm the package name is free**: `npm view simplefocgenerator-mcp version` returns
   `E404` for an unused name. npm names are first-come, first-served.

## First publish (manual, once — already done for 1.0.0)

The first version has to be published from your machine: Trusted Publishing is configured on
the package's settings page on npmjs.com, which only exists after the first publish.

```powershell
cd mcp
npm run check:release       # metadata + synced codegen
npm pack --dry-run          # shows the exact tarball contents
npm publish                 # publishes simplefocgenerator-mcp@1.0.0, confirm with 2FA
```

Verify:

```powershell
npm view simplefocgenerator-mcp version
npx -y simplefocgenerator-mcp     # starts the stdio server (waits for input; Ctrl+C to stop)
```

and open <https://www.npmjs.com/package/simplefocgenerator-mcp>.

> Published versions are permanent: `1.0.0` can never be reused, even after `npm unpublish`.

## Enable Trusted Publishing (automatic releases from GitHub Actions)

After this, the workflow publishes new versions with OIDC: no npm token or OTP in GitHub, and
npm automatically attaches a provenance statement.

1. On npmjs.com open **simplefocgenerator-mcp → Settings → Trusted publishing** and add a
   **GitHub Actions** publisher:
   - **Organization or user:** `stijnsprojects`
   - **Repository:** `simplefocgenerator`
   - **Workflow filename:** `publish-mcp.yml` (file name only; must match
     `.github/workflows/publish-mcp.yml`)
   - **Environment name:** leave empty
   - **Allowed actions:** enable **Allow npm publish** (direct publish). New configurations
     only allow staged publishing by default; without this the workflow's `npm publish` fails.
2. A new trusted publisher configuration must complete its first successful publish **within
   2 days**, otherwise it expires (delete and re-add it). Create it when you are ready to push
   a release tag, or recreate it before the next release.
3. Once the first workflow publish has succeeded, lock the package down: **Settings → Publishing
   access → "Require two-factor authentication and disallow tokens"**. Trusted publishing keeps
   working; long-lived tokens stop working.

The workflow file has to be on the default branch (commit it with the other changes).

## Releasing a new version (automatic)

Use `X.Y.Z` for the new version (e.g. `1.0.3`). The tag, `package.json`, `server.json` and the
commit message must all carry the same version.

1. Bump the version in **both** places (they must match; `check:release` enforces it):

   ```powershell
   cd mcp
   npm version patch --no-git-tag-version    # updates package.json + package-lock.json
   ```

   Then set the same version in [`server.json`](./server.json): the top-level `version` and
   `packages[0].version`. (`minor` / `major` instead of `patch` works the same way.)

2. Check, smoke-test and commit:

   ```powershell
   npm run check:release
   npm run smoke
   cd ..
   git add mcp
   git commit -m "simplefocgenerator-mcp X.Y.Z"
   git push
   ```

   Check the identity and **no co-author/AI trailer** before committing (see
   [Attribution and account identity](#attribution-and-account-identity)).

3. Tag and push the tag. This starts the publish workflow:

   ```powershell
   git tag mcp-vX.Y.Z
   git push origin mcp-vX.Y.Z
   ```

4. Follow **Actions → Publish MCP server to npm** (`gh run list --workflow=publish-mcp.yml`
   and `gh run watch <id>`). The workflow (working directory `mcp/`):
   - installs with `npm ci`,
   - runs `scripts/check-release.mjs <tag version>` and fails if the tag does not match
     `package.json` or any metadata is out of sync,
   - runs `npm pack --dry-run` to build and verify the tarball (runs `prepack`, lists the files),
   - runs `npm publish` using Trusted Publishing (OIDC, `id-token: write`); `prepublishOnly`
     re-checks the metadata, `prepack` syncs `lib/codegen.js` and provenance is generated
     automatically.

5. Wait until the new version is actually visible on the npm registry. The workflow log says
   *"Your package is being processed and may take a few minutes"*; in practice it took about
   two minutes. Poll the registry directly (avoids the local npm cache):

   ```powershell
   (Invoke-RestMethod 'https://registry.npmjs.org/simplefocgenerator-mcp').'dist-tags'
   ```

   If `npx` reports `ETARGET ... No matching version found` right after the publish, the local
   npm cache still has the old packument: run `npm cache clean --force` and retry.

6. Verify the published package:

   ```powershell
   cd mcp
   npm view simplefocgenerator-mcp version gitHead dist.attestations.provenance.predicateType
   npm run smoke:published -- X.Y.Z
   ```

   `gitHead` must be the release commit (provenance comes from that commit). The smoke test
   must print `SMOKE TEST PASSED`.

### Manual workflow run (before tagging)

**Actions → Publish MCP server to npm → Run workflow** (`gh workflow run publish-mcp.yml -f dry_run=true`)
checks the metadata and builds and verifies the package with `npm pack --dry-run` (`dry_run`
is checked by default) and changes nothing on npm. Untick `dry_run` to publish the current
`mcp/package.json` version directly (only works if that version is not on npm yet).

### Without GitHub Actions

```powershell
cd mcp
npm run check:release
npm login        # if your session expired
npm publish      # 2FA prompt
```

`npm publish --dry-run` cannot be used to verify when the version already exists on npm — it
fails with `You cannot publish over the previously published versions`. Use `npm pack --dry-run`.

> If `prepack`/`sync:codegen` rewrites `mcp/lib/codegen.js` and `git status` shows it modified
> with a line-ending-only diff (Windows `core.autocrlf=true`), restore it with
> `git checkout -- mcp/lib/codegen.js`; `git diff --ignore-space-at-eol` confirms there is no
> real change.

## List the server in the official MCP Registry

The [MCP Registry](https://registry.modelcontextprotocol.io) is a free discovery index for MCP
servers; it stores metadata only and points clients at the npm package. It is currently in
preview. The registry manifest is [`server.json`](./server.json).

Already in place:

- `package.json` has `"mcpName": "io.github.stijnsprojects/simplefocgenerator"`, the ownership
  marker the registry checks in the published npm tarball. It must equal `server.json` `name`.
- `server.json` has the npm package identifier/version and a description of at most 100
  characters (the registry rejects longer ones).

Steps, after the version is on npm (repeat after every npm release whose version should be
listed):

1. Get the `mcp-publisher` binary (it is not an npm package; see
   [Authentication](#authentication-what-the-assistant-can-do-and-when-to-ask-the-user) for the
   download snippet; on macOS/Linux `brew install mcp-publisher`).

2. Authenticate at the registry and publish from `mcp/`:

   ```powershell
   cd mcp
   mcp-publisher.exe login github    # device flow: ask the user to open the URL and enter the code
   mcp-publisher.exe validate
   mcp-publisher.exe publish
   ```

   If the login token expired, run `login` again immediately before `publish`. `publish` waits
   until the npm version is available (up to ~4 minutes) and prints
   `✓ Server io.github.stijnsprojects/simplefocgenerator version X.Y.Z`.

3. Verify (the registry lists every published version; the new one is the latest entry):

   ```powershell
   Invoke-RestMethod 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.stijnsprojects/simplefocgenerator'
   ```

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `E403 ... cannot publish over the previously published versions` / `npm error You cannot publish over the previously published versions: X.Y.Z` | That version already exists on npm (npm versions are immutable). Bump the version. For verification use `npm pack --dry-run` (what the workflow does), not `npm publish --dry-run`, which always fails when the version exists. |
| `E404` / "name already taken" | Someone else registered the package name; pick a new name and update `package.json`, `server.json`, `sveltekit/static/llms.txt` / `mcp.json` and the workflow references. |
| Workflow fails with `ENEEDAUTH` / "Unable to authenticate" | Trusted publisher fields must be exact (user, repo, workflow filename including `.yml`) and the job needs `id-token: write`. Do not set `registry-url` or `NODE_AUTH_TOKEN` in the workflow. `repository.url` in `package.json` must match the GitHub repo. |
| Workflow is rejected because only staged publishing is allowed | Enable "Allow npm publish" on the trusted publisher, or change the workflow to `npm stage publish` and approve the staged package on npmjs.com with 2FA. |
| Trusted publisher configuration expired | It was not used within 2 days of creation. Delete it, add it again and publish within 2 days. |
| Workflow publish step succeeded but `npm view` still shows the old version | npm says the package is "being processed and may take a few minutes" (about 2 minutes in practice). Poll `https://registry.npmjs.org/simplefocgenerator-mcp` directly. |
| `npx ... ETARGET No matching version found` right after publish | Local npm cache still has the old packument. `npm cache clean --force` (after confirming the version is on the registry) and retry. |
| `mcp-publisher`: "Registry validation failed for package" | The published npm version lacks `mcpName` matching `server.json` `name`, or the `server.json` `version` / `packages[0].version` does not match the npm version. |
| `mcp-publisher`: `registry token expired` | The registry login token is short-lived; run `mcp-publisher login github` again immediately before publishing. |
| `mcp-publisher`: `Token exchange failed ... Use a personal access token that starts with ghp_ or github_pat_` | `gh auth token` is a `gho_` OAuth token and is not accepted. Use the device flow (`mcp-publisher login github`) or a classic/fine-grained PAT. |
| `serverInfo.version` in `initialize` does not match the release | `server.js` reads the version from `package.json` at runtime (since 1.0.2); check that the published tarball has the right `package.json` version. Never hardcode the version in `server.js`. |
| `spawn EINVAL` when a Node script starts `npx.cmd` on Windows | Node 24 on Windows cannot spawn `.cmd` files directly; go through `cmd.exe /d /s /c` (see `scripts/smoke-test.mjs`) or use `npm run smoke:published`. |
| `check:release` reports `lib/codegen.js` is out of date | Run `npm run sync:codegen` in `mcp/`. |
| `git status` shows `mcp/lib/codegen.js` modified after `npm pack` with no real diff | Line-ending-only change from `prepack`/`sync:codegen` on Windows (`core.autocrlf=true`). Check with `git diff --ignore-space-at-eol` and restore with `git checkout -- mcp/lib/codegen.js`. |
| `0.0.0-stage` appears in the version list on npmjs.com | Placeholder npm creates when `npm stage publish` is used on a package that does not exist yet. It is harmless: `latest` and `npm install` resolve to the real release. To remove it (within 72 hours): `npm unpublish simplefocgenerator-mcp@0.0.0-stage`. |

## References

- npm: creating and publishing unscoped public packages —
  <https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages>
- npm: Trusted publishing for npm packages — <https://docs.npmjs.com/trusted-publishers>
- npm: Staged publishing — <https://docs.npmjs.com/staged-publishing>
- MCP Registry quickstart —
  <https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx>
