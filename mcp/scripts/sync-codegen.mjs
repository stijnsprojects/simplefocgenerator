// Copies the canonical generator logic from sveltekit/src/lib/codegen.js into
// mcp/lib/codegen.js so that this package is self-contained when published to npm.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../../sveltekit/src/lib/codegen.js');
const destDir = resolve(here, '../lib');
const dest = resolve(destDir, 'codegen.js');

mkdirSync(destDir, { recursive: true });
const body = readFileSync(src, 'utf8');
writeFileSync(
	dest,
	`// AUTO-GENERATED from sveltekit/src/lib/codegen.js by mcp/scripts/sync-codegen.mjs — do not edit.\n${body}`,
	'utf8'
);
console.log(`Synced ${src} -> ${dest}`);
