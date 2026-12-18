import { mkdirSync, copyFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../src-tauri/target/release/simplefocgenerator.exe');
const destDir = resolve(here, '../../release');
const dest = resolve(destDir, 'SimpleFOCGenerator.exe');

mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);
console.log(`Copied ${src} -> ${dest} (${(statSync(dest).size / 1024 / 1024).toFixed(2)} MB)`);
