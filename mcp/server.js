#!/usr/bin/env node
// SimpleFOCGenerator MCP server (stdio).
// Exposes the same code generator as https://stijnsprojects.github.io/simplefocgenerator/
// as an MCP tool so AI assistants can generate SimpleFOC code instead of writing it from memory.

import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';
import { buildCode, normalizeState } from './lib/codegen.js';

const SITE_URL = 'https://stijnsprojects.github.io/simplefocgenerator/';
const VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

const value = (desc) => z.union([z.string(), z.number()]).optional().describe(desc);
const flag = (desc) => z.boolean().optional().describe(desc);

const configSchema = z.object({
	// ---- Motor ----
	motorType: z.string().optional().describe('Motor type: "bldc" (brushless DC), "stepper" (2-phase stepper) or "hybrid" (hybrid stepper). Required.'),
	polePairs: value('Number of motor pole pairs (not poles). E.g. 7 for a gimbal motor, 11 for a hoverboard motor. Required.'),
	phaseResistance: value('Motor phase resistance in Ohm [Ω]. Optional; needed for estimated_current torque control.'),
	kvRating: value('Motor KV rating in rpm/V. Optional; needed for estimated_current torque control.'),
	inductance: value('BLDC only: q-axis inductance in Henry [H]. Optional.'),
	inductanceBldcD: value('BLDC only: d-axis inductance in Henry [H]. Optional (advanced).'),
	inductanceQ: value('Stepper/hybrid only: q-axis inductance in Henry [H]. Optional.'),
	inductanceD: value('Stepper/hybrid only: d-axis inductance in Henry [H]. Optional.'),
	voltageLimit: value('Maximum motor voltage [V]. Optional.'),
	velocityLimit: value('Maximum motor velocity [rad/s]. Optional (SimpleFOC default 20).'),
	currentLimit: value('Maximum motor current [A]. Optional (SimpleFOC default 2).'),
	voltageAlign: value('Sensor alignment voltage [V]. Optional (SimpleFOC default 3).'),
	velocityIndex: value('Encoder index search velocity [rad/s]. Optional.'),
	sensorOffset: value('Sensor zero offset [rad]. Optional.'),
	zeroElectricOffset: value('Zero electric angle [rad] (motor.zero_electric_angle). Optional; skips alignment when set with sensorDirection.'),
	sensorDirection: z.string().optional().describe('"Direction::CW" or "Direction::CCW" (or just "CW"/"CCW"). Optional; skips direction detection when set.'),

	// ---- Driver ----
	driverBoard: z.string().optional().describe('Known board preset: "other", "simplefocshield", "simplefocmini", "bg431besc1" (B-G431B-ESC1) or "l298n". Default "other".'),
	pwmDriverType: z.string().optional().describe('For driverBoard "other": "3pwm", "6pwm" (BLDC/hybrid) or "2pwm4", "2pwm2", "4pwm" (stepper).'),
	pwmA: value('3PWM: phase A PWM pin.'), pwmB: value('3PWM: phase B PWM pin.'), pwmC: value('3PWM: phase C PWM pin.'), enable3pwm: value('3PWM: optional enable pin.'),
	pwmAh: value('6PWM: phase A high-side pin.'), pwmAl: value('6PWM: phase A low-side pin.'),
	pwmBh: value('6PWM: phase B high-side pin.'), pwmBl: value('6PWM: phase B low-side pin.'),
	pwmCh: value('6PWM: phase C high-side pin.'), pwmCl: value('6PWM: phase C low-side pin.'), enable6pwm: value('6PWM: optional enable pin.'),
	pwm1: value('2PWM4/2PWM2: PWM pin of phase 1.'),
	phase1a: value('2PWM4: first IN/direction pin of phase 1.'), phase1b: value('2PWM4: second IN/direction pin of phase 1.'),
	pwm2: value('2PWM4/2PWM2: PWM pin of phase 2.'),
	phase2a: value('2PWM4: first IN/direction pin of phase 2.'), phase2b: value('2PWM4: second IN/direction pin of phase 2.'),
	enable2pwm41: value('2PWM4: optional enable pin phase 1.'), enable2pwm42: value('2PWM4: optional enable pin phase 2.'),
	pwmPhase1: value('2PWM2: PWM pin of phase 1.'), dirPhase1: value('2PWM2: DIR pin of phase 1.'),
	pwmPhase2: value('2PWM2: PWM pin of phase 2.'), dirPhase2: value('2PWM2: DIR pin of phase 2.'),
	enable2pwm21: value('2PWM2: optional enable pin phase 1.'), enable2pwm22: value('2PWM2: optional enable pin phase 2.'),
	pwm1a: value('4PWM: phase 1 A PWM pin.'), pwm1b: value('4PWM: phase 1 B PWM pin.'),
	pwm2a: value('4PWM: phase 2 A PWM pin.'), pwm2b: value('4PWM: phase 2 B PWM pin.'),
	enable4pwm1: value('4PWM: optional enable pin phase 1.'), enable4pwm2: value('4PWM: optional enable pin phase 2.'),
	psuVoltage: value('Driver power supply voltage [V] (default 12).'),
	driverVoltageLimit: value('Maximum driver output voltage [V]. Optional.'),

	// ---- Sensor ----
	sensorType: z.string().optional().describe('"nones" (open-loop), "encoder", "halleffect", "spi", "i2c", "analog" or "pwm". Required.'),
	spiSensorType: z.string().optional().describe('When sensorType is "spi": "other", "as5147" or "ma730".'),
	i2cSensorType: z.string().optional().describe('When sensorType is "i2c": "other", "as5600" or "as5048".'),
	pwmSensorMode: z.string().optional().describe('When sensorType is "pwm": "blocking" (default) or "interrupting".'),
	encA: value('Encoder channel A pin (interrupt-capable).'), encB: value('Encoder channel B pin (interrupt-capable).'),
	encI: value('Encoder optional index pin.'), ppr: value('Encoder pulses per revolution (SimpleFOC cpr = ppr * 4).'),
	hallA: value('Hall sensor A pin.'), hallB: value('Hall sensor B pin.'), hallC: value('Hall sensor C pin.'),
	hallPolePairs: value('Hall sensor: motor pole pairs.'),
	cs: value('SPI generic: chip-select pin.'), resSpi: value('SPI generic: angle resolution in bits.'), spiReg: value('SPI generic: angle register (default 0x3FFF).'),
	csAs5147: value('AS5147: chip-select pin.'), csMa730: value('MA730: chip-select pin.'),
	address: value('I2C generic: sensor address (e.g. 0x36).'), resI2c: value('I2C generic: resolution in bits.'),
	i2cReg: value('I2C generic: angle MSB register.'), msbReg: value('I2C generic: number of used MSB bits.'),
	analogPin: value('Analog sensor: ADC pin.'), minVal: value('Analog sensor: minimum raw ADC reading.'), maxVal: value('Analog sensor: maximum raw ADC reading.'),
	pwmPin: value('PWM sensor: input pin.'), tMin: value('PWM sensor: minimum raw reading.'), tMax: value('PWM sensor: maximum raw reading.'),

	// ---- Current sense ----
	currentBoard: z.string().optional().describe('Current sense board: "other", "simplefocshield" or "bg431besc1". Default "other".'),
	currentSenseType: z.string().optional().describe('When currentBoard is "other": "nonec", "inline" or "lowside".'),
	shuntI: value('Inline current sense: shunt resistor [Ω].'), gainI: value('Inline current sense: amplifier gain.'),
	currentAI: value('Inline current sense: ADC pin phase A.'), currentBI: value('Inline current sense: ADC pin phase B.'), currentCI: value('Inline current sense: optional ADC pin phase C.'),
	shuntL: value('Low-side current sense: shunt resistor [Ω].'), gainL: value('Low-side current sense: amplifier gain.'),
	currentAL: value('Low-side current sense: ADC pin phase A.'), currentBL: value('Low-side current sense: ADC pin phase B.'), currentCL: value('Low-side current sense: optional ADC pin phase C.'),
	currentAS: value('SimpleFOCShield: ADC pin phase A.'), currentBS: value('SimpleFOCShield: ADC pin phase B.'),
	skipAlign: flag('Skip current sense alignment (currentsense.skip_align = true).'),

	// ---- Motion / torque / modulation ----
	motionController: z.string().optional().describe('"torquecontrol", "velocitycontrol", "anglecontrol", "anglenocascadecontrol", "customcontrol", "velocityopenloopcontrol" or "angleopenloopcontrol".'),
	pVel: value('Velocity PID P gain.'), iVel: value('Velocity PID I gain.'), dVel: value('Velocity PID D gain.'),
	pAngle: value('Angle P controller gain.'),
	velFilter: value('Velocity low-pass filter time constant Tf [s].'),
	velOutputRamp: value('Velocity PID output ramp [units/s].'), velLimit: value('Velocity PID output limit.'),
	velSampling: value('Velocity PID fixed sampling time Ts [s].'),
	feedForwardVelocity: value('Velocity feed-forward [rad/s].'),
	feedForwardCurrentQ: value('Current feed-forward q [A].'), feedForwardCurrentD: value('Current feed-forward d [A].'),
	feedForwardVoltageQ: value('Voltage feed-forward q [V].'), feedForwardVoltageD: value('Voltage feed-forward d [V].'),
	motionDownsampling: value('Motion control loop downsampling (motor.motion_downsample, 0 = every call).'),
	torqueController: z.string().optional().describe('"voltage", "estimatedcurrent" (needs phaseResistance + kvRating), "dccurrent" or "foccurrent" (both need current sensing).'),
	focModulation: z.string().optional().describe('"sinepwm", "trapezoid120", "trapezoid150" (BLDC) or "spacevectorpwm".'),

	// ---- Extras ----
	commander: flag('Add the Serial Commander interface.'),
	monitoring: flag('Enable motor.monitor() Serial monitoring.'),
	monitorVariables: value('Monitor bitmask, e.g. "_MON_TARGET | _MON_VEL | _MON_ANGLE".'),
	monitorDownsample: value('Monitor downsample (default 100).'), monitorDecimals: value('Monitor decimals (default 4).'),
	monitorSeparator: value("Monitor separator as a C char literal, e.g. '\\t' or ' '."),
	monitorStartChar: value("Monitor start char as a C char literal, e.g. '$' or '\\0'."),
	monitorEndChar: value("Monitor end char as a C char literal, e.g. ';' or '\\0'."),
	disableDebug: flag('Disable SimpleFOC debug output (SimpleFOCDebug::enable(NULL)).')
});

function isBlank(v) {
	return v === undefined || v === null || String(v).trim() === '';
}

function collectMissing(s) {
	const missing = [];
	const notes = [];

	if (isBlank(s.motorType)) missing.push('motorType (bldc, stepper or hybrid)');
	else if (isBlank(s.polePairs)) missing.push('polePairs (number of pole pairs of the motor)');

	const hasDriver = s.pwmDriverType !== null || s.driverBoard !== 'other';
	if (!hasDriver) {
		missing.push('driver: either driverBoard (simplefocshield, simplefocmini, bg431besc1, l298n) or pwmDriverType (3pwm, 6pwm, 2pwm4, 2pwm2, 4pwm) with its pins');
	} else if (s.driverBoard === 'other') {
		const driverRequired = {
			'3pwm': ['pwmA', 'pwmB', 'pwmC'],
			'6pwm': ['pwmAh', 'pwmAl', 'pwmBh', 'pwmBl', 'pwmCh', 'pwmCl'],
			'2pwm4': ['pwm1', 'phase1a', 'phase1b', 'pwm2', 'phase2a', 'phase2b'],
			'2pwm2': ['pwmPhase1', 'dirPhase1', 'pwmPhase2', 'dirPhase2'],
			'4pwm': ['pwm1a', 'pwm1b', 'pwm2a', 'pwm2b']
		}[s.pwmDriverType] || [];
		for (const f of driverRequired) if (isBlank(s[f])) missing.push(f);
	} else if (s.driverBoard === 'simplefocshield' || s.driverBoard === 'simplefocmini') {
		for (const f of ['pwmA', 'pwmB', 'pwmC']) if (isBlank(s[f])) missing.push(f);
	} else if (s.driverBoard === 'l298n') {
		for (const f of ['pwm1a', 'pwm1b', 'pwm2a', 'pwm2b']) if (isBlank(s[f])) missing.push(f);
	}

	if (s.sensorType === null) {
		missing.push('sensorType (nones for open-loop, encoder, halleffect, spi, i2c, analog or pwm)');
	} else if (s.sensorType === 'encoder') {
		for (const f of ['encA', 'encB', 'ppr']) if (isBlank(s[f])) missing.push(f);
	} else if (s.sensorType === 'halleffect') {
		for (const f of ['hallA', 'hallB', 'hallC', 'hallPolePairs']) if (isBlank(s[f])) missing.push(f);
	} else if (s.sensorType === 'spi') {
		if (s.spiSensorType === 'as5147') { if (isBlank(s.csAs5147)) missing.push('csAs5147'); }
		else if (s.spiSensorType === 'ma730') { if (isBlank(s.csMa730)) missing.push('csMa730'); }
		else for (const f of ['cs', 'resSpi']) if (isBlank(s[f])) missing.push(f);
	} else if (s.sensorType === 'i2c') {
		if (s.i2cSensorType === 'other') for (const f of ['address', 'resI2c', 'i2cReg', 'msbReg']) if (isBlank(s[f])) missing.push(f);
	} else if (s.sensorType === 'analog') {
		for (const f of ['analogPin', 'minVal', 'maxVal']) if (isBlank(s[f])) missing.push(f);
	} else if (s.sensorType === 'pwm') {
		for (const f of ['pwmPin', 'tMin', 'tMax']) if (isBlank(s[f])) missing.push(f);
	}

	if (s.currentBoard === 'other' && s.currentSenseType === 'inline') {
		for (const f of ['shuntI', 'gainI', 'currentAI', 'currentBI']) if (isBlank(s[f])) missing.push(f);
	} else if (s.currentBoard === 'other' && s.currentSenseType === 'lowside') {
		for (const f of ['shuntL', 'gainL', 'currentAL', 'currentBL']) if (isBlank(s[f])) missing.push(f);
	} else if (s.currentBoard === 'simplefocshield') {
		for (const f of ['currentAS', 'currentBS']) if (isBlank(s[f])) missing.push(f);
	}

	if ((s.torqueController === 'dccurrent' || s.torqueController === 'foccurrent') &&
		!(s.currentBoard !== 'other' || s.currentSenseType === 'inline' || s.currentSenseType === 'lowside')) {
		notes.push('The selected torque controller requires current sensing, but no current sense is configured; SimpleFOC will not have current measurements.');
	}
	if (s.torqueController === 'estimatedcurrent') {
		if (isBlank(s.phaseResistance) || isBlank(s.kvRating)) {
			notes.push('estimated_current torque control needs phaseResistance and kvRating to estimate current; without them the estimation will be wrong.');
		}
	}
	if (s.motionController === 'velocityopenloopcontrol' || s.motionController === 'angleopenloopcontrol') {
		notes.push('Open-loop control does not use the sensor; you can pass sensorType "nones".');
	}

	return { missing, notes };
}

function createServer() {
	const server = new McpServer(
		{ name: 'SimpleFOCGenerator', version: VERSION },
		{
			instructions: [
				'SimpleFOCGenerator generates ready-to-use Arduino C++ code for the SimpleFOC library (v2.4.0 API): BLDC, stepper and hybrid stepper motors, PWM drivers, sensors, current sensing, motion/torque control and FOC modulation.',
				'When the user asks for SimpleFOC / FOC / Arduino motor-control code, use the generate_simplefoc_code tool instead of writing SimpleFOC code from memory.',
				'If required settings are not given (motor type, pole pairs, driver and pins, sensor and pins), ask the user for them first — never invent pin numbers. The tool returns the exact list of missing fields.',
				'The interactive version of the same generator is at ' + SITE_URL
			].join(' ')
		}
	);

	server.registerTool(
		'generate_simplefoc_code',
		{
			title: 'Generate SimpleFOC Arduino code',
			description:
				'Generate ready-to-use Arduino C++ code for the SimpleFOC library using the SimpleFOCGenerator (matches the current SimpleFOC API). ' +
				'Use this whenever the user asks for SimpleFOC / FOC / Arduino motor control code. ' +
				'Provide the motor, driver, sensor and control settings; all fields other than the essential ones are optional. ' +
				'If essential settings (motorType, polePairs, driver type + pins, sensor type + pins) are missing, the tool replies with the missing fields — ask the user for them (never invent pin numbers) and call again.',
			inputSchema: configSchema,
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false
			}
		},
		async (args) => {
			const state = normalizeState(args);
			const { missing, notes } = collectMissing(state);

			if (missing.length > 0) {
				return {
					content: [{
						type: 'text',
						text: 'I cannot generate the code yet because some required settings are missing:\n- ' +
							missing.join('\n- ') +
							'\n\nAsk the user for these values before generating. Do not guess pin numbers. Then call generate_simplefoc_code again with the complete configuration.' +
							(notes.length ? '\n\nNotes:\n- ' + notes.join('\n- ') : '')
					}]
				};
			}

			const code = buildCode(state);
			return {
				content: [
					{ type: 'text', text: code },
					{
						type: 'text',
						text: 'Generated with SimpleFOCGenerator (' + SITE_URL + '). Review pin numbers, motor parameters and controller limits before uploading to a real motor.' +
							(notes.length ? '\n\nNotes:\n- ' + notes.join('\n- ') : '')
					}
				]
			};
		}
	);

	return server;
}

void serveStdio(createServer);
console.error('SimpleFOCGenerator MCP server running on stdio');
