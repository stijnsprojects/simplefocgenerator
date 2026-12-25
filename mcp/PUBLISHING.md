# Publishing the MCP server to npm

`mcp/` is published as the public, unscoped npm package **`simplefocgenerator-mcp`**.
Public packages on npmjs.org are free.

| | |
|---|---|
| npm package | `simplefocgenerator-mcp` |
| MCP Registry name | `io.github.stijnsprojects/simplefocgenerator` |
| Registry manifest | [`server.json`](./server.json) |
| Release workflow | [`.github/workflows/publish-mcp.yml`](../.github/workflows/publish-mcp.yml) |
| Release tag | `mcp-v<version>`, e.g. `mcp-v1.0.1` |
| Tarball contents | `server.js`, `lib/codegen.js`, `server.json`, `README.md`, `package.json` |

## Checklist: what you have to do

1. Create an npm account, verify the email and enable 2FA (one-time, see below).
2. Run `npm login` on your machine.
3. First publish, manually: `cd mcp` → `npm publish` (creates version 1.0.0 on npmjs.org).
4. On npmjs.com → **simplefocgenerator-mcp → Settings → Trusted publishing**, add a GitHub
   Actions publisher for `stijnsprojects/simplefocgenerator`, workflow `publish-mcp.yml`, with
   **Allow npm publish** enabled.
5. For every later release: bump the version in `mcp/package.json` and `mcp/server.json`,
   commit, then push a `mcp-v<version>` tag. GitHub Actions builds and publishes the package.
6. Optional: list the released version in the official MCP Registry with `mcp-publisher`.

## What the scripts do

- `npm run sync:codegen` copies `sveltekit/src/lib/codegen.js` to `mcp/lib/codegen.js`.
  `prepack` runs it automatically before every `npm pack` / `npm publish`, so the published
  package always carries the current generator.
- `npm run check:release` verifies that `package.json` and `server.json` agree on the package
  name and version, that `mcpName` matches the `server.json` name, that the registry description
  is at most 100 characters, that the required files exist and that `lib/codegen.js` is in sync
  with `sveltekit/src/lib/codegen.js`. It runs automatically before `npm publish`
  (`prepublishOnly`). Pass a version to also check a release tag:
  `node scripts/check-release.mjs 1.0.1`.

## What you need to do (one-time)

1. **Create an npm account** at <https://www.npmjs.com/signup> and verify your email address
   (publishing is blocked until it is verified).
2. **Enable 2FA** on npmjs.com: Account → Two-factor authentication → enable it for
   authorization and publishing. Direct `npm publish` requires 2FA.
3. **Log in on the command line**:
   ```powershell
   npm login
   npm whoami
   ```
4. **Confirm the package name is still free** (it was when this was written):
   ```powershell
   npm view simplefocgenerator-mcp version
   ```
   `E404` means the name is available. npm names are first-come, first-served.

## First publish (manual, once)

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

1. Bump the version in **both** places (they must match; `check:release` enforces it):

   ```powershell
   cd mcp
   npm version patch --no-git-tag-version    # updates package.json + package-lock.json
   ```

   Then set the same version in [`server.json`](./server.json): the top-level `version` and
   `packages[0].version`. (`minor` / `major` instead of `patch` works the same way.)

2. Check and commit:

   ```powershell
   npm run check:release
   cd ..
   git add mcp
   git commit -m "simplefocgenerator-mcp 1.0.1"
   git push
   ```

3. Tag and push the tag. This starts the publish workflow:

   ```powershell
   git tag mcp-v1.0.1
   git push origin mcp-v1.0.1
   ```

4. Follow **Actions → Publish MCP server to npm**. The workflow (working directory `mcp/`):
   - installs with `npm ci`,
   - runs `scripts/check-release.mjs <tag version>` and fails if the tag does not match
     `package.json` or any metadata is out of sync,
   - runs `npm pack --dry-run` to build and verify the tarball (runs `prepack`, lists the files),
   - runs `npm publish` using Trusted Publishing (OIDC, `id-token: write`); `prepublishOnly`
     re-checks the metadata, `prepack` syncs `lib/codegen.js` and provenance is generated
     automatically.
5. Verify that <https://www.npmjs.com/package/simplefocgenerator-mcp> shows the new version
   and a provenance badge, and that `npx -y simplefocgenerator-mcp@latest` works.

### Manual workflow run (before tagging)

**Actions → Publish MCP server to npm → Run workflow** checks the metadata and builds and
verifies the package with `npm pack --dry-run` (`dry_run` is checked by default) and changes
nothing on npm. Untick `dry_run` to publish the current `mcp/package.json` version directly
(only works if that version is not on npm yet).

### Without GitHub Actions

```powershell
cd mcp
npm run check:release
npm login        # if your session expired
npm publish      # 2FA prompt
```

## Optional: list the server in the official MCP Registry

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

1. Install the `mcp-publisher` binary (it is not an npm package):

   ```powershell
   $arch = if ([System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture -eq "Arm64") { "arm64" } else { "amd64" }
   Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_windows_$arch.tar.gz" -OutFile "mcp-publisher.tar.gz"
   tar xf mcp-publisher.tar.gz mcp-publisher.exe
   Remove-Item mcp-publisher.tar.gz
   ```

   Move `mcp-publisher.exe` to a folder on your `PATH` (macOS/Linux: `brew install mcp-publisher`).

2. Authenticate at the registry (device-code login in the browser) and publish from `mcp/`:

   ```powershell
   cd mcp
   mcp-publisher login github
   mcp-publisher publish
   ```

3. Verify:

   ```powershell
   curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.stijnsprojects/simplefocgenerator"
   ```

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `E403 ... cannot publish over the previously published versions` | That version already exists on npm. Bump the version. |
| `E404` / "name already taken" | Someone else registered the package name; pick a new name and update `package.json`, `server.json`, `sveltekit/static/llms.txt` / `mcp.json` and the workflow references. |
| Workflow fails with `ENEEDAUTH` / "Unable to authenticate" | Trusted publisher fields must be exact (user, repo, workflow filename including `.yml`) and the job needs `id-token: write`. Do not set `registry-url` or `NODE_AUTH_TOKEN` in the workflow. `repository.url` in `package.json` must match the GitHub repo. |
| Workflow is rejected because only staged publishing is allowed | Enable "Allow npm publish" on the trusted publisher, or change the workflow to `npm stage publish` and approve the staged package on npmjs.com with 2FA. |
| Trusted publisher configuration expired | It was not used within 2 days of creation. Delete it, add it again and publish within 2 days. |
| `mcp-publisher`: "Registry validation failed for package" | The published npm version lacks `mcpName` matching `server.json` `name`, or the `server.json` `version` / `packages[0].version` does not match the npm version. |
| `check:release` reports `lib/codegen.js` is out of date | Run `npm run sync:codegen` in `mcp/`. |
| `0.0.0-stage` appears in the version list on npmjs.com | Placeholder npm creates when `npm stage publish` is used on a package that does not exist yet. It is harmless: `latest` and `npm install` resolve to the real release. To remove it (within 72 hours): `npm unpublish simplefocgenerator-mcp@0.0.0-stage`. |

## References

- npm: creating and publishing unscoped public packages —
  <https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages>
- npm: Trusted publishing for npm packages — <https://docs.npmjs.com/trusted-publishers>
- npm: Staged publishing — <https://docs.npmjs.com/staged-publishing>
- MCP Registry quickstart —
  <https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx>
