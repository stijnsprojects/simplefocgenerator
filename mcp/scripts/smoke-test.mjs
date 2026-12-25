#!/usr/bin/env node
// Smoke-tests the MCP server over stdio: initialize, tools/list, a full generate_simplefoc_code
// call and the missing-fields path.
//
// Usage:
//   node scripts/smoke-test.mjs                # local mcp/server.js
//   node scripts/smoke-test.mjs --published    # npx -y simplefocgenerator-mcp (latest on npm)
//   node scripts/smoke-test.mjs --published 1.0.2
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgDir = resolve(here, '..');
const pkg = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8'));

const args = process.argv.slice(2);
const published = args.includes('--published');
const publishedVersion = published ? (args.find((a) => !a.startsWith('--')) ?? 'latest') : null;

function startServer() {
	if (!published) {
		return spawn(process.execPath, [resolve(pkgDir, 'server.js')], { stdio: ['pipe', 'pipe', 'pipe'] });
	}
	const spec = publishedVersion === 'latest' ? pkg.name : `${pkg.name}@${publishedVersion}`;
	const cmd = `npx -y ${spec}`;
	// Node 24 on Windows throws EINVAL when spawning .cmd files directly, so go through cmd.exe.
	return process.platform === 'win32'
		? spawn(process.env.ComSpec, ['/d', '/s', '/c', cmd], { stdio: ['pipe', 'pipe', 'pipe'], cwd: pkgDir })
		: spawn('sh', ['-c', cmd], { stdio: ['pipe', 'pipe', 'pipe'], cwd: pkgDir });
}

const proc = startServer();
let buf = '';
let err = '';
const pending = new Map();
let nextId = 1;
let finished = false;

const request = (method, params) => new Promise((resolveRequest, rejectRequest) => {
	const id = nextId++;
	pending.set(id, { resolve: resolveRequest, reject: rejectRequest });
	proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
});
const notify = (method, params) => proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');

proc.stderr.on('data', (d) => (err += d));
proc.stdout.on('data', (d) => {
	buf += d;
	let idx;
	while ((idx = buf.indexOf('\n')) >= 0) {
		const line = buf.slice(0, idx).trim();
		buf = buf.slice(idx + 1);
		if (!line) continue;
		let msg;
		try { msg = JSON.parse(line); } catch { continue; }
		if (msg.id && pending.has(msg.id)) {
			const { resolve: ok, reject } = pending.get(msg.id);
			pending.delete(msg.id);
			msg.error ? reject(new Error(JSON.stringify(msg.error))) : ok(msg.result);
		}
	}
});
proc.on('error', (e) => fail(`failed to start server: ${e.message}`));
proc.on('close', (code) => {
	if (!finished && code) fail(`server exited with code ${code}\n${err.slice(0, 800)}`);
});

setTimeout(() => fail('timed out after 120 s\n' + err.slice(0, 800)), 120000).unref();

let failures = 0;
const check = (condition, label) => {
	if (condition) {
		console.log(`  ok  ${label}`);
	} else {
		failures++;
		console.log(`  FAIL ${label}`);
	}
};
function fail(message) {
	if (finished) return;
	finished = true;
	console.error(`SMOKE TEST FAILED: ${message}`);
	try { proc.kill(); } catch {}
	process.exit(1);
}

// The setup from the original MCP test: BLDC 7pp, 3PWM, encoder with index, inline current sense,
// angle control with foc_current torque.
const fullConfig = {
	motorType: 'bldc', polePairs: 7, phaseResistance: 12, kvRating: 100,
	voltageLimit: 12, velocityLimit: 20, currentLimit: 1.5,
	driverBoard: 'other', pwmDriverType: '3pwm', pwmA: 9, pwmB: 10, pwmC: 11, enable3pwm: 8, psuVoltage: 12,
	sensorType: 'encoder', encA: 2, encB: 3, encI: 4, ppr: 2048,
	currentBoard: 'other', currentSenseType: 'inline', shuntI: 0.01, gainI: 50,
	currentAI: 'A0', currentBI: 'A1', currentCI: 'A2',
	motionController: 'anglecontrol', pVel: 0.2, iVel: 20, dVel: 0, pAngle: 20, velFilter: 0.005,
	torqueController: 'foccurrent', focModulation: 'sinepwm', commander: true, monitoring: true
};

try {
	console.log(`Smoke-testing ${published ? `published ${pkg.name}@${publishedVersion} via npx` : `local ${pkg.name}@${pkg.version}`}...`);

	const init = await request('initialize', {
		protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke-test', version: '1.0.0' }
	});
	notify('notifications/initialized', {});
	console.log(`serverInfo: ${JSON.stringify(init.serverInfo)}`);
	check(init.serverInfo?.name === 'SimpleFOCGenerator', 'serverInfo.name is SimpleFOCGenerator');
	if (!published) check(init.serverInfo?.version === pkg.version, `serverInfo.version matches package.json (${pkg.version})`);
	if (published && publishedVersion !== 'latest') check(init.serverInfo?.version === publishedVersion, `serverInfo.version matches requested version (${publishedVersion})`);

	const list = await request('tools/list', {});
	check(list.tools.some((t) => t.name === 'generate_simplefoc_code'), 'tools/list contains generate_simplefoc_code');

	const res = await request('tools/call', { name: 'generate_simplefoc_code', arguments: fullConfig });
	check(res.content?.length === 2, 'full config returns code + note blocks');
	const code = res.content[0].text;
	for (const snippet of [
		'BLDCMotor motor = BLDCMotor(7, 12, 100);',
		'BLDCDriver3PWM driver = BLDCDriver3PWM(9, 10, 11, 8);',
		'Encoder sensor = Encoder(2, 3, 2048, 4);',
		'InlineCurrentSense currentsense = InlineCurrentSense(0.01, 50, A0, A1, A2);',
		'MotionControlType::angle',
		'TorqueControlType::foc_current',
		'FOCModulationType::SinePWM',
		'Commander command = Commander(Serial);',
		'motor.useMonitoring(Serial);',
		'motor.loopFOC();',
		'motor.move();',
		'command.run();'
	]) {
		check(code.includes(snippet), `generated code contains "${snippet}"`);
	}

	const missing = await request('tools/call', { name: 'generate_simplefoc_code', arguments: { motorType: 'bldc' } });
	const missingText = missing.content[0].text;
	check(missingText.includes('cannot generate the code yet'), 'incomplete config is rejected');
	check(missingText.includes('polePairs') && missingText.includes('sensorType') && missingText.includes('driver'), 'missing-fields reply lists polePairs, driver and sensorType');
	check(missingText.includes('Do not guess pin numbers'), 'missing-fields reply forbids inventing pin numbers');
} catch (e) {
	fail(e.message);
}

if (failures > 0) {
	finished = true;
	console.error(`SMOKE TEST FAILED: ${failures} check(s) failed`);
	try { proc.kill(); } catch {}
	process.exit(1);
}
console.log('SMOKE TEST PASSED');
finished = true;
proc.kill();
process.exit(0);
