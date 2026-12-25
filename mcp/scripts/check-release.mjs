#!/usr/bin/env node
// Pre-flight checks before publishing mcp/ to npm and the official MCP Registry.
// Usage: node scripts/check-release.mjs [expected-version]
// expected-version is the release tag without the "mcp-v" prefix (e.g. 1.0.0).
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgDir = resolve(here, '..');
const repoDir = resolve(pkgDir, '..');

const readJson = (file) => JSON.parse(readFileSync(resolve(pkgDir, file), 'utf8'));
const pkg = readJson('package.json');
const server = readJson('server.json');

const errors = [];
const expect = (condition, message) => {
	if (!condition) errors.push(message);
};

expect(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(pkg.version), `package.json version "${pkg.version}" is not a semver version`);
expect(typeof pkg.mcpName === 'string' && pkg.mcpName.length > 0, 'package.json is missing "mcpName" (required by the MCP Registry)');
expect(existsSync(resolve(pkgDir, 'server.js')), 'server.js is missing');
expect(existsSync(resolve(pkgDir, 'lib', 'codegen.js')), 'lib/codegen.js is missing');
expect(existsSync(resolve(pkgDir, 'README.md')), 'README.md is missing');

expect(server.name === pkg.mcpName, `server.json name "${server.name}" does not match package.json mcpName "${pkg.mcpName}"`);
expect(
	typeof server.description === 'string' && server.description.length > 0 && server.description.length <= 100,
	`server.json description must be 1-100 characters (currently ${server.description?.length ?? 0})`
);
expect(server.version === pkg.version, `server.json version "${server.version}" does not match package.json version "${pkg.version}"`);

const npmPackage = (server.packages ?? []).find((p) => p.registryType === 'npm');
expect(Boolean(npmPackage), 'server.json has no npm package in "packages"');
if (npmPackage) {
	expect(npmPackage.identifier === pkg.name, `server.json npm identifier "${npmPackage.identifier}" does not match package.json name "${pkg.name}"`);
	expect(npmPackage.version === pkg.version, `server.json npm version "${npmPackage.version}" does not match package.json version "${pkg.version}"`);
}

const canonical = readFileSync(resolve(repoDir, 'sveltekit', 'src', 'lib', 'codegen.js'), 'utf8').replace(/\r\n/g, '\n');
const synced = readFileSync(resolve(pkgDir, 'lib', 'codegen.js'), 'utf8').replace(/\r\n/g, '\n');
expect(synced.endsWith(canonical), 'mcp/lib/codegen.js is out of date with sveltekit/src/lib/codegen.js - run "npm run sync:codegen"');

const expectedVersion = process.argv[2];
if (expectedVersion) {
	expect(pkg.version === expectedVersion, `package.json version "${pkg.version}" does not match release tag "mcp-v${expectedVersion}"`);
}

if (errors.length > 0) {
	console.error(`Release check failed for ${pkg.name}:`);
	for (const message of errors) console.error(` - ${message}`);
	process.exit(1);
}

console.log(`Release check passed for ${pkg.name}@${pkg.version}`);
