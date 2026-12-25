# SimpleFOCGenerator MCP server

This folder contains a [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server that
exposes the SimpleFOCGenerator as a tool for AI assistants (GitHub Copilot in VS Code, Claude
Desktop, Claude Code, Cursor, …).

When an assistant is connected to this server and the user asks for SimpleFOC / FOC / Arduino
motor-control code, the model can call `generate_simplefoc_code` instead of writing SimpleFOC code
from memory. The generated code uses the same logic and the same SimpleFOC v2.4.0 API as the
website at <https://stijnsprojects.github.io/simplefocgenerator/>.

Published package: [`simplefocgenerator-mcp` on npm](https://www.npmjs.com/package/simplefocgenerator-mcp),
listed in the official MCP Registry as `io.github.stijnsprojects/simplefocgenerator`.
The server reports the package version from `package.json` in `initialize` (`serverInfo.version`).

## Tool

### `generate_simplefoc_code`

Input: a flat configuration object mirroring the website's settings (`motorType`, `polePairs`,
`driverBoard`/`pwmDriverType` + pins, `sensorType` + pins, current sense, motion/torque
controller, modulation, monitoring, commander, …). Only the essential fields are required:

- `motorType` (`bldc`, `stepper`, `hybrid`) and `polePairs`
- driver (`driverBoard` preset, or `pwmDriverType` + its pins)
- `sensorType` (+ its pins, or `nones` for open-loop)

If something required is missing, the tool replies with the list of missing fields and tells the
model to ask the user for them (it is explicitly instructed never to invent pin numbers).

Output: the generated Arduino C++ code (two text blocks: the code, then a short note/links).

## Run it

From a checkout of this repository:

```powershell
cd mcp
npm install
npm start          # node server.js — speaks MCP over stdio
```

Or directly from npm (no checkout needed):

```powershell
npx -y simplefocgenerator-mcp
```

## Connect a client

### GitHub Copilot in VS Code (this repository)

The repo ships `.vscode/mcp.json`, so VS Code offers the server in the MCP view
(`@mcp` / Extensions → MCP Servers → Start). No configuration needed.

### VS Code (any folder) — `mcp.json`

```json
{
  "servers": {
    "simplefocgenerator": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "simplefocgenerator-mcp"]
    }
  }
}
```

(or run from a checkout: `"command": "node", "args": ["C:/path/to/repo/mcp/server.js"]`)

### Claude Desktop / Claude Code — `.mcp.json` or `claude_desktop_config.json`

```json
{
  "mcpServers": {
    "simplefocgenerator": {
      "command": "npx",
      "args": ["-y", "simplefocgenerator-mcp"]
    }
  }
}
```

The repository also ships a root `.mcp.json` with a repo-relative command for Claude Code.

### Cursor / other MCP clients

Any stdio MCP client works: command `npx -y simplefocgenerator-mcp`, or
`node <path-to-repo>/mcp/server.js`.

## How discovery works

LLMs cannot install MCP servers on their own — a human connects the server once in their client,
after which the model sees the tool and its instructions. To make it easy to find and use:

- `.vscode/mcp.json` (VS Code workspace) and `.mcp.json` (Claude Code) at the repository root
- `sveltekit/static/llms.txt` — served at
  <https://stijnsprojects.github.io/simplefocgenerator/llms.txt>, following the
  [llms.txt](https://llmstxt.org) convention, with a short description of the generator, the MCP
  server, and example prompts
- `sveltekit/static/mcp.json` — machine-readable descriptor of the server
- a small note in the site footer linking to `llms.txt`
- the server's `instructions` and the tool description tell the model *when* to use the tool and
  to ask the user for missing settings
- npm: [`simplefocgenerator-mcp`](https://www.npmjs.com/package/simplefocgenerator-mcp) (published,
  installed with `npx -y simplefocgenerator-mcp`)
- MCP Registry: `io.github.stijnsprojects/simplefocgenerator` (metadata in [`server.json`](./server.json),
  see [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.stijnsprojects/simplefocgenerator))

See [PUBLISHING.md](https://github.com/stijnsprojects/simplefocgenerator/blob/main/mcp/PUBLISHING.md)
for the release process: bumping the version, Trusted Publishing via GitHub Actions, the MCP
registry steps and the authentication/attribution rules.

## Development

The code generation logic is shared with the website. The canonical file is
`sveltekit/src/lib/codegen.js`; `mcp/lib/codegen.js` is a copy made by:

```powershell
cd mcp
npm run sync:codegen
```

`prepack` runs this automatically before `npm pack` / `npm publish`. Before publishing, run
`npm run check:release` to verify `package.json`, `server.json` and the synced codegen (see
[PUBLISHING.md](https://github.com/stijnsprojects/simplefocgenerator/blob/main/mcp/PUBLISHING.md)).

Smoke-test the server over stdio (`initialize` → `tools/list` → `tools/call` with the full
test setup, plus the missing-fields path):

```powershell
npm run smoke                          # local mcp/server.js
npm run smoke:published                # npx -y simplefocgenerator-mcp (latest on npm)
npm run smoke:published -- 1.0.2       # a specific published version
```

Test the server interactively with the MCP Inspector:

```powershell
npx @modelcontextprotocol/inspector node server.js
```
