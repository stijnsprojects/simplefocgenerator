// AUTO-GENERATED from sveltekit/src/lib/codegen.js by mcp/scripts/sync-codegen.mjs — do not edit.
// Pure SimpleFOC code generator — shared between the website and the MCP server.
// No Svelte / DOM dependencies: importable from Node and Vite alike.

export function createDefaultState() {
	return {
		motorType: null,
		polePairs: '', phaseResistance: '', kvRating: '',
		inductance: '', inductanceBldcD: '', inductanceD: '', inductanceQ: '',
		voltageLimit: '', velocityLimit: '',
		voltageAlign: '', velocityIndex: '', sensorOffset: '', zeroElectricOffset: '',
		sensorDirection: '', currentLimit: '',

		driverBoard: 'other', pwmDriverType: null,
		pwmA: '', pwmB: '', pwmC: '', enable3pwm: '',
		pwmAh: '', pwmAl: '', pwmBh: '', pwmBl: '', pwmCh: '', pwmCl: '', enable6pwm: '',
		pwm1: '', phase1a: '', phase1b: '', pwm2: '', phase2a: '', phase2b: '', enable2pwm41: '', enable2pwm42: '',
		pwmPhase1: '', dirPhase1: '', pwmPhase2: '', dirPhase2: '', enable2pwm21: '', enable2pwm22: '',
		pwm1a: '', pwm1b: '', pwm2a: '', pwm2b: '', enable4pwm1: '', enable4pwm2: '',
		psuVoltage: '', driverVoltageLimit: '',

		sensorType: null, spiSensorType: 'other', i2cSensorType: 'other', pwmSensorMode: 'blocking',
		encA: '', encB: '', encI: '', ppr: '',
		hallA: '', hallB: '', hallC: '', hallPolePairs: '',
		cs: '', resSpi: '', spiReg: '', csAs5147: '', csMa730: '',
		address: '', resI2c: '', i2cReg: '', msbReg: '',
		analogPin: '', minVal: '', maxVal: '',
		pwmPin: '', tMin: '', tMax: '',

		currentBoard: 'other', currentSenseType: null,
		shuntI: '', gainI: '', currentAI: '', currentBI: '', currentCI: '',
		shuntL: '', gainL: '', currentAL: '', currentBL: '', currentCL: '',
		currentAS: '', currentBS: '', skipAlign: false,

		motionController: null,
		pVel: '', iVel: '', dVel: '', pAngle: '',
		velFilter: '', velOutputRamp: '', velLimit: '', velSampling: '',
		feedForwardVelocity: '', feedForwardCurrentQ: '', feedForwardCurrentD: '',
		feedForwardVoltageQ: '', feedForwardVoltageD: '',
		motionDownsampling: '',

		torqueController: null,
		focModulation: null,

		commander: false, monitoring: false,
		monitorVariables: '', monitorDownsample: '', monitorDecimals: '',
		monitorSeparator: '', monitorStartChar: '', monitorEndChar: '',
		disableDebug: false
	};
}

export function hasCurrentSense(s) {
	return s.currentBoard !== 'other' ||
		s.currentSenseType === 'inline' ||
		s.currentSenseType === 'lowside';
}
export function hasSensor(s) {
	return s.sensorType !== null && s.sensorType !== 'nones';
}
export function isBldc(s) { return s.motorType === 'bldc'; }
export function isStepper(s) { return s.motorType === 'stepper'; }
export function isHybrid(s) { return s.motorType === 'hybrid'; }
export function motorSelected(s) { return s.motorType !== null; }

// Trailing empty optional arguments are dropped; empty arguments before a
// filled one become NOT_SET, so positional C++ arguments never shift.
function argList(vals, required) {
	let lastFilled = -1;
	for (let i = 0; i < vals.length; i++) {
		if (vals[i].trim() !== '') lastFilled = i;
	}
	if (lastFilled < 0) return '';
	const end = Math.max(required, lastFilled + 1);
	return vals.slice(0, end).map(v => (v.trim() === '' ? 'NOT_SET' : v.trim())).join(', ');
}

export function buildCode(s) {
	const L = [];
	const T = (n) => '    '.repeat(n);
	const B = () => L.push('');

	const showBldcMotor = isBldc(s);
	const showStepperMotor = isStepper(s);
	const showHybridMotor = isHybrid(s);
	const show3Pwm = s.pwmDriverType === '3pwm' || s.driverBoard === 'simplefocshield' || s.driverBoard === 'simplefocmini';
	const show6Pwm = s.pwmDriverType === '6pwm' || s.driverBoard === 'bg431besc1';
	const show2Pwm4 = s.pwmDriverType === '2pwm4';
	const show2Pwm2 = s.pwmDriverType === '2pwm2';
	const show4Pwm = s.pwmDriverType === '4pwm' || s.driverBoard === 'l298n';
	const showEncoder = s.sensorType === 'encoder';
	const showHall = s.sensorType === 'halleffect';
	const showSpiGeneric = s.sensorType === 'spi' && s.spiSensorType === 'other';
	const showAs5147 = s.sensorType === 'spi' && s.spiSensorType === 'as5147';
	const showMa730 = s.sensorType === 'spi' && s.spiSensorType === 'ma730';
	const showI2cGeneric = s.sensorType === 'i2c' && s.i2cSensorType === 'other';
	const showAs5600 = s.sensorType === 'i2c' && s.i2cSensorType === 'as5600';
	const showAs5048 = s.sensorType === 'i2c' && s.i2cSensorType === 'as5048';
	const showAnalog = s.sensorType === 'analog';
	const showPwmSensor = s.sensorType === 'pwm';
	const showInterruptingSensor = s.sensorType === 'pwm' && s.pwmSensorMode === 'interrupting';
	const showInlineCurrent = (s.currentBoard === 'other' && s.currentSenseType === 'inline') || s.currentBoard === 'simplefocshield';
	const showLowsideCurrent = (s.currentBoard === 'other' && s.currentSenseType === 'lowside') || s.currentBoard === 'bg431besc1';
	const showNoneCurrent = s.currentBoard === 'other' && s.currentSenseType === 'nonec';
	const showCustom = s.motionController === 'customcontrol';

	L.push('#include <SimpleFOC.h>');
	B();

	const hasMotor = motorSelected(s);
	const hasDriver = hasMotor && (s.pwmDriverType !== null || s.driverBoard !== 'other');

	// Motor
	if (showBldcMotor) {
		L.push('// BLDC motor instance BLDCMotor(polepairs, (R), (KV), (Lq), (Ld))');
		L.push(`BLDCMotor motor = BLDCMotor(${argList([s.polePairs, s.phaseResistance, s.kvRating, s.inductance, s.inductanceBldcD], 1)});`);
		B();
	}
	if (showStepperMotor) {
		L.push('// Stepper motor instance StepperMotor(polepairs, (R), (KV), (Lq), (Ld))');
		L.push(`StepperMotor motor = StepperMotor(${argList([s.polePairs, s.phaseResistance, s.kvRating, s.inductanceQ, s.inductanceD], 1)});`);
		B();
	}
	if (showHybridMotor) {
		L.push('// Hybrid stepper motor instance HybridStepperMotor(polepairs, (R), (KV), (Lq), (Ld))');
		L.push(`HybridStepperMotor motor = HybridStepperMotor(${argList([s.polePairs, s.phaseResistance, s.kvRating, s.inductanceQ, s.inductanceD], 1)});`);
		B();
	}

	// Driver
	if (show3Pwm) {
		L.push('// BLDC driver instance BLDCDriver3PWM(phA, phB, phC, (en))');
		L.push(`BLDCDriver3PWM driver = BLDCDriver3PWM(${argList([s.pwmA, s.pwmB, s.pwmC, s.enable3pwm], 3)});`);
		B();
	}
	if (show6Pwm) {
		L.push('// BLDC driver instance BLDCDriver6PWM(phA_h, phA_l, phB_h, phB_l, phC_h, phC_l, (en))');
		if (s.driverBoard === 'bg431besc1') {
			L.push('BLDCDriver6PWM driver = BLDCDriver6PWM(A_PHASE_UH, A_PHASE_UL, A_PHASE_VH, A_PHASE_VL, A_PHASE_WH, A_PHASE_WL);');
		} else {
			L.push(`BLDCDriver6PWM driver = BLDCDriver6PWM(${argList([s.pwmAh, s.pwmAl, s.pwmBh, s.pwmBl, s.pwmCh, s.pwmCl, s.enable6pwm], 6)});`);
		}
		B();
	}
	if (show2Pwm4) {
		L.push('// Stepper driver instance StepperDriver2PWM(pwm1, in1, pwm2, in2, (en1), (en2))');
		L.push(`int in1[] = {${argList([s.phase1a, s.phase1b], 2)}};`);
		L.push(`int in2[] = {${argList([s.phase2a, s.phase2b], 2)}};`);
		L.push(`StepperDriver2PWM driver = StepperDriver2PWM(${argList([s.pwm1, 'in1', s.pwm2, 'in2', s.enable2pwm41, s.enable2pwm42], 4)});`);
		B();
	}
	if (show2Pwm2) {
		L.push('// Stepper driver instance StepperDriver2PWM(pwm1, dir1, pwm2, dir2, (en1), (en2))');
		L.push(`StepperDriver2PWM driver = StepperDriver2PWM(${argList([s.pwmPhase1, s.dirPhase1, s.pwmPhase2, s.dirPhase2, s.enable2pwm21, s.enable2pwm22], 4)});`);
		B();
	}
	if (show4Pwm) {
		L.push('// Stepper driver instance StepperDriver4PWM(ph1A, ph1B, ph2A, ph2B, (en1), (en2))');
		L.push(`StepperDriver4PWM driver = StepperDriver4PWM(${argList([s.pwm1a, s.pwm1b, s.pwm2a, s.pwm2b, s.enable4pwm1, s.enable4pwm2], 4)});`);
		B();
	}

	// Sensor
	if (showEncoder) {
		L.push('// position / angle sensor instance Encoder(encA, encB, ppr, (index))');
		L.push('// these should be hardware interrupt pins, these are not the same for all microcontrollers https://docs.simplefoc.com/encoder#step-3-encoder-interrupt-setup');
		L.push(`Encoder sensor = Encoder(${argList([s.encA, s.encB, s.ppr, s.encI], 3)});`);
		L.push('void doA(){sensor.handleA();}');
		L.push('void doB(){sensor.handleB();}');
		if (s.encI !== '') L.push('void doIndex(){sensor.handleIndex();}');
		B();
	}
	if (showHall) {
		L.push('// position / angle sensor instance HallSensor(hallA, hallB, hallC, pole pairs)');
		L.push(`HallSensor sensor = HallSensor(${argList([s.hallA, s.hallB, s.hallC, s.hallPolePairs], 4)});`);
		L.push('void doA(){sensor.handleA();}');
		L.push('void doB(){sensor.handleB();}');
		L.push('void doC(){sensor.handleC();}');
		B();
	}
	if (showSpiGeneric) {
		L.push('// position / angle sensor instance MagneticSensorSPI(chip select, bit resolution, angle register)');
		L.push(`MagneticSensorSPI sensor = MagneticSensorSPI(${argList([s.cs, s.resSpi, s.spiReg], 2)});`);
		B();
	}
	if (showI2cGeneric) {
		L.push('// position / angle sensor instance MagneticSensorI2C(chip address, bit resolution, angle read register msb, used msb register bits)');
		L.push(`MagneticSensorI2C sensor = MagneticSensorI2C(${argList([s.address, s.resI2c, s.i2cReg, s.msbReg], 4)});`);
		B();
	}
	if (showAnalog) {
		L.push('// position / angle sensor instance MagneticSensorAnalog(analog pin, minimum, maximum)');
		L.push(`MagneticSensorAnalog sensor = MagneticSensorAnalog(${argList([s.analogPin, s.minVal, s.maxVal], 3)});`);
		B();
	}
	if (showPwmSensor) {
		L.push('// position / angle sensor instance MagneticSensorPWM(PWM pin, minimum pulse, maximum pulse)');
		L.push(`MagneticSensorPWM sensor = MagneticSensorPWM(${argList([s.pwmPin, s.tMin, s.tMax], 3)});`);
		if (showInterruptingSensor) {
			L.push('// create the buffering function');
			L.push('void doPWM(){sensor.handlePWM();}');
		}
		B();
	}
	if (showAs5147) {
		L.push('// position / angle sensor instance MagneticSensorSPI(AS5147_SPI, chip select)');
		L.push(`MagneticSensorSPI sensor = MagneticSensorSPI(AS5147_SPI, ${s.csAs5147});`);
		B();
	}
	if (showMa730) {
		L.push('// position / angle sensor instance MagneticSensorSPI(MA730_SPI, chip select)');
		L.push(`MagneticSensorSPI sensor = MagneticSensorSPI(MA730_SPI, ${s.csMa730});`);
		B();
	}
	if (showAs5600) {
		L.push('// position / angle sensor instance');
		L.push('MagneticSensorI2C sensor = MagneticSensorI2C(AS5600_I2C);');
		B();
	}
	if (showAs5048) {
		L.push('// position / angle sensor instance');
		L.push('MagneticSensorI2C sensor = MagneticSensorI2C(AS5048_I2C);');
		B();
	}

	// Current sense
	if (showInlineCurrent) {
		L.push('// inline current sense instance InlineCurrentSense(R, gain, phA, phB, (phC))');
		if (s.currentBoard === 'simplefocshield') {
			L.push(`InlineCurrentSense currentsense = InlineCurrentSense(${argList(['0.01', '50', s.currentAS, s.currentBS], 4)});`);
		} else {
			L.push(`InlineCurrentSense currentsense = InlineCurrentSense(${argList([s.shuntI, s.gainI, s.currentAI, s.currentBI, s.currentCI], 4)});`);
		}
		B();
	}
	if (showLowsideCurrent) {
		if (s.currentBoard === 'bg431besc1') {
			L.push('// low side current sense instance LowsideCurrentSense(R, gain, phA, phB, phC)');
			L.push('LowsideCurrentSense currentsense = LowsideCurrentSense(0.003, -64.0/7.0, A_OP1_OUT, A_OP2_OUT, A_OP3_OUT);');
		} else {
			L.push('// lowside current sense instance LowsideCurrentSense(R, gain, phA, phB, (phC))');
			L.push(`LowsideCurrentSense currentsense = LowsideCurrentSense(${argList([s.shuntL, s.gainL, s.currentAL, s.currentBL, s.currentCL], 4)});`);
		}
		B();
	}

	// Custom motion control
	if (showCustom) {
		L.push('// custom motion control function (advanced)');
		L.push('float customMotionControl(FOCMotor* motor) {');
		L.push(T(1) + '// return target torque (A or V depending on torque control)');
		L.push(T(1) + 'return 0;');
		L.push('}');
		B();
	}

	// Commander
	if (s.commander) {
		L.push('// commander instance');
		L.push('Commander command = Commander(Serial);');
		L.push('void doTarget(char* cmd){command.motion(&motor, cmd);}');
		B();
	}

	// setup()
	L.push('void setup() {');

	if (s.monitoring || s.commander) {
		L.push(T(1) + '// start serial');
		L.push(T(1) + 'Serial.begin(115200);');
		B();
	}

	if (showI2cGeneric || showAs5600 || showAs5048) {
		L.push(T(1) + '// set I2C clock speed');
		L.push(T(1) + 'Wire.setClock(400000);');
		B();
	}

	if (showHall) {
		L.push(T(1) + '// USE_EXTERN is default (1k - 5k recommended), change to USE_INTERN if needed');
		L.push(T(1) + 'sensor.pullup = Pullup::USE_EXTERN;');
	}

	if (hasSensor(s)) {
		L.push(T(1) + '// initialize sensor');
		L.push(T(1) + 'sensor.init();');
	}

	if (showEncoder) {
		L.push(T(1) + '// enable encoder interrupts');
		const idx = s.encI !== '' ? ', doIndex' : '';
		L.push(T(1) + `sensor.enableInterrupts(doA, doB${idx});`);
	}
	if (showHall) {
		L.push(T(1) + '// enable Hall effect interrupts');
		L.push(T(1) + 'sensor.enableInterrupts(doA, doB, doC);');
	}
	if (showInterruptingSensor) {
		L.push(T(1) + '// enable PWM interrupts');
		L.push(T(1) + 'sensor.enableInterrupt(doPWM);');
		B();
	}

	if (hasSensor(s)) {
		L.push(T(1) + '// link sensor to motor');
		L.push(T(1) + 'motor.linkSensor(&sensor);');
		B();
	}

	if (hasDriver && s.psuVoltage !== '') {
		L.push(T(1) + '// set power supply voltage');
		L.push(T(1) + `driver.voltage_power_supply = ${s.psuVoltage};`);
	}
	if (hasDriver && s.driverVoltageLimit !== '') {
		L.push(T(1) + '// set driver voltage limit, this phase voltage');
		L.push(T(1) + `driver.voltage_limit = ${s.driverVoltageLimit};`);
	}

	if (hasDriver) {
		L.push(T(1) + '// initialize driver');
		L.push(T(1) + 'driver.init();');
		L.push(T(1) + '// link driver to motor');
		L.push(T(1) + 'motor.linkDriver(&driver);');
	}

	if (showNoneCurrent) B();

	if (hasCurrentSense(s)) {
		L.push(T(1) + '// link driver to current sense');
		L.push(T(1) + 'currentsense.linkDriver(&driver);');
		B();
	}

	if (showCustom) {
		L.push(T(1) + '// link custom motion control function');
		L.push(T(1) + 'motor.linkCustomMotionControl(customMotionControl);');
		B();
	}

	// Motion control type
	const motionMap = {
		torquecontrol: 'torque', velocitycontrol: 'velocity', anglecontrol: 'angle',
		anglenocascadecontrol: 'angle_nocascade', customcontrol: 'custom',
		velocityopenloopcontrol: 'velocity_openloop', angleopenloopcontrol: 'angle_openloop'
	};
	if (s.motionController && motionMap[s.motionController]) {
		const label = s.motionController === 'torquecontrol' ? 'torque (default)' : motionMap[s.motionController].replace('_', ' ');
		L.push(T(1) + `// set motion control type to ${label}`);
		L.push(T(1) + `motor.controller = MotionControlType::${motionMap[s.motionController]};`);
		B();
	}

	if (s.motionDownsampling !== '') {
		L.push(T(1) + '// set motion control loop downsampling');
		L.push(T(1) + `motor.motion_downsample = ${s.motionDownsampling};`);
		B();
	}

	// Torque control type
	const torqueMap = { voltage: 'voltage', estimatedcurrent: 'estimated_current', dccurrent: 'dc_current', foccurrent: 'foc_current' };
	if (s.torqueController && torqueMap[s.torqueController]) {
		const label = s.torqueController === 'voltage' ? 'voltage (default)' : torqueMap[s.torqueController].replace('_', ' ');
		L.push(T(1) + `// set torque control type to ${label}`);
		L.push(T(1) + `motor.torque_controller = TorqueControlType::${torqueMap[s.torqueController]};`);
		B();
	}

	// FOC modulation
	const focMap = { sinepwm: 'SinePWM', trapezoid120: 'Trapezoid_120', trapezoid150: 'Trapezoid_150', spacevectorpwm: 'SpaceVectorPWM' };
	const focLabels = { sinepwm: 'sinusoidal', trapezoid120: 'trapezoidal 120', trapezoid150: 'trapezoidal 150', spacevectorpwm: 'space vector modulation' };
	if (s.focModulation && focMap[s.focModulation]) {
		L.push(T(1) + `// set FOC modulation type to ${focLabels[s.focModulation]}`);
		L.push(T(1) + `motor.foc_modulation = FOCModulationType::${focMap[s.focModulation]};`);
		B();
	}

	// PID
	if (s.pVel !== '') { L.push(T(1) + '// velocity PID controller'); L.push(T(1) + `motor.PID_velocity.P = ${s.pVel};`); }
	if (s.iVel !== '') L.push(T(1) + `motor.PID_velocity.I = ${s.iVel};`);
	if (s.dVel !== '') L.push(T(1) + `motor.PID_velocity.D = ${s.dVel};`);
	if (s.velFilter !== '') { L.push(T(1) + '// velocity filter and PID advanced parameters'); L.push(T(1) + `motor.LPF_velocity.Tf = ${s.velFilter};`); }
	if (s.velOutputRamp !== '') L.push(T(1) + `motor.PID_velocity.output_ramp = ${s.velOutputRamp};`);
	if (s.velLimit !== '') L.push(T(1) + `motor.PID_velocity.limit = ${s.velLimit};`);
	if (s.velSampling !== '') L.push(T(1) + `motor.PID_velocity.Ts = ${s.velSampling};`);
	if (s.feedForwardVelocity !== '') { L.push(T(1) + '// feed-forward terms'); L.push(T(1) + `motor.feed_forward_velocity = ${s.feedForwardVelocity};`); }
	if (s.feedForwardCurrentQ !== '') L.push(T(1) + `motor.feed_forward_current.q = ${s.feedForwardCurrentQ};`);
	if (s.feedForwardCurrentD !== '') L.push(T(1) + `motor.feed_forward_current.d = ${s.feedForwardCurrentD};`);
	if (s.feedForwardVoltageQ !== '') L.push(T(1) + `motor.feed_forward_voltage.q = ${s.feedForwardVoltageQ};`);
	if (s.feedForwardVoltageD !== '') L.push(T(1) + `motor.feed_forward_voltage.d = ${s.feedForwardVoltageD};`);
	if (s.pAngle !== '') { L.push(T(1) + '// angle / position P controller'); L.push(T(1) + `motor.P_angle.P = ${s.pAngle};`); }

	// Limits
	if (s.voltageLimit !== '') { L.push(T(1) + '// set motor voltage limit, this limits Vq'); L.push(T(1) + `motor.voltage_limit = ${s.voltageLimit};`); }
	if (s.velocityLimit !== '') { L.push(T(1) + '// set motor velocity limit'); L.push(T(1) + `motor.velocity_limit = ${s.velocityLimit};`); }
	if (s.currentLimit !== '') { L.push(T(1) + '// set motor current limit, this limits Iq'); L.push(T(1) + `motor.current_limit = ${s.currentLimit};`); }
	if (s.voltageLimit !== '' || s.velocityLimit !== '' || s.currentLimit !== '') B();

	// Alignment
	if (s.voltageAlign !== '') { L.push(T(1) + '// motor alignment and sensor parameters'); L.push(T(1) + `motor.voltage_sensor_align = ${s.voltageAlign};`); }
	if (s.velocityIndex !== '') L.push(T(1) + `motor.velocity_index_search = ${s.velocityIndex};`);
	if (s.sensorOffset !== '') L.push(T(1) + `motor.sensor_offset = ${s.sensorOffset};`);
	if (s.zeroElectricOffset !== '') L.push(T(1) + `motor.zero_electric_angle = ${s.zeroElectricOffset};`);
	if (s.sensorDirection !== '') L.push(T(1) + `motor.sensor_direction = ${s.sensorDirection};`);
	if (s.voltageAlign !== '' || s.velocityIndex !== '' || s.sensorOffset !== '' || s.zeroElectricOffset !== '' || s.sensorDirection !== '') B();

	// Monitoring
	if (s.monitoring) {
		L.push(T(1) + '// use monitoring');
		L.push(T(1) + 'motor.useMonitoring(Serial);');
		if (s.monitorVariables !== '') L.push(T(1) + `motor.monitor_variables = ${s.monitorVariables};`);
		if (s.monitorDownsample !== '') L.push(T(1) + `motor.monitor_downsample = ${s.monitorDownsample};`);
		if (s.monitorDecimals !== '') L.push(T(1) + `motor.monitor_decimals = ${s.monitorDecimals};`);
		if (s.monitorSeparator !== '') L.push(T(1) + `motor.monitor_separator = ${s.monitorSeparator};`);
		if (s.monitorStartChar !== '') L.push(T(1) + `motor.monitor_start_char = ${s.monitorStartChar};`);
		if (s.monitorEndChar !== '') L.push(T(1) + `motor.monitor_end_char = ${s.monitorEndChar};`);
		if (s.disableDebug) L.push(T(1) + 'SimpleFOCDebug::enable(NULL);');
		B();
	}

	if (hasCurrentSense(s)) {
		L.push(T(1) + '// initialize current sensing and link it to the motor');
		L.push(T(1) + '// https://docs.simplefoc.com/inline_current_sense#where-to-place-the-current_sense-configuration-in-your-foc-code');
		if (s.skipAlign) L.push(T(1) + 'currentsense.skip_align = true;');
		L.push(T(1) + 'currentsense.init();');
		L.push(T(1) + 'motor.linkCurrentSense(&currentsense);');
		B();
	}

	if (hasMotor) {
		L.push(T(1) + '// initialize motor');
		L.push(T(1) + 'motor.init();');
		B();
	}

	if (hasSensor(s)) {
		L.push(T(1) + '// align sensor and start FOC');
		L.push(T(1) + 'motor.initFOC();');
		B();
	}

	if (s.commander) {
		L.push(T(1) + '// add command to commander');
		L.push(T(1) + `command.add('M', doTarget, "target");`);
		B();
	}

	if (hasMotor) {
		L.push(T(1) + '_delay(1000);');
	}
	L.push('}');
	B();

	// loop()
	L.push('void loop() {');

	if (hasSensor(s)) {
		L.push(T(1) + '// main FOC algorithm function, the higher the execution frequency, the better, don\'t put delays in the loop');
		L.push(T(1) + 'motor.loopFOC();');
		B();
	}

	if (hasMotor) {
		L.push(T(1) + '// this function can be run at much lower frequency than loopFOC()');
		L.push(T(1) + 'motor.move();');
		B();
	}

	if (s.monitoring) {
		L.push(T(1) + '// significantly slowing the execution down');
		L.push(T(1) + 'motor.monitor();');
		B();
	}

	if (s.commander) {
		L.push(T(1) + '// user communication');
		L.push(T(1) + 'command.run();');
	}

	L.push('}');

	return L.join('\n');
}

// ---- Normalization of partial/external configs (used by the MCP server) ----

const ENUMS = {
	motorType: { values: ['bldc', 'stepper', 'hybrid'], aliases: { brushless: 'bldc', bldc: 'bldc', stepper: 'stepper', hybrid: 'hybrid' } },
	driverBoard: {
		values: ['other', 'simplefocshield', 'simplefocmini', 'bg431besc1', 'l298n'],
		aliases: { other: 'other', simplefocshield: 'simplefocshield', simplefocmini: 'simplefocmini', bg431besc1: 'bg431besc1', l298n: 'l298n' }
	},
	pwmDriverType: { values: ['3pwm', '6pwm', '2pwm4', '2pwm2', '4pwm'], aliases: {} },
	sensorType: {
		values: ['nones', 'encoder', 'halleffect', 'spi', 'i2c', 'analog', 'pwm'],
		aliases: { none: 'nones', nones: 'nones', encoder: 'encoder', hall: 'halleffect', halleffect: 'halleffect', spi: 'spi', i2c: 'i2c', analog: 'analog', pwm: 'pwm' }
	},
	spiSensorType: { values: ['other', 'as5147', 'ma730'], aliases: {} },
	i2cSensorType: { values: ['other', 'as5600', 'as5048'], aliases: {} },
	pwmSensorMode: { values: ['blocking', 'interrupting'], aliases: {} },
	currentBoard: { values: ['other', 'simplefocshield', 'bg431besc1'], aliases: {} },
	currentSenseType: {
		values: ['nonec', 'inline', 'lowside'],
		aliases: { none: 'nonec', nonec: 'nonec', inline: 'inline', lowside: 'lowside' }
	},
	motionController: {
		values: ['torquecontrol', 'velocitycontrol', 'anglecontrol', 'anglenocascadecontrol', 'customcontrol', 'velocityopenloopcontrol', 'angleopenloopcontrol'],
		aliases: {
			torque: 'torquecontrol', torquecontrol: 'torquecontrol',
			velocity: 'velocitycontrol', velocitycontrol: 'velocitycontrol',
			angle: 'anglecontrol', position: 'anglecontrol', anglecontrol: 'anglecontrol',
			anglenocascade: 'anglenocascadecontrol', anglenocascadecontrol: 'anglenocascadecontrol',
			custom: 'customcontrol', customcontrol: 'customcontrol',
			velocityopenloop: 'velocityopenloopcontrol', velocityopenloopcontrol: 'velocityopenloopcontrol',
			angleopenloop: 'angleopenloopcontrol', angleopenloopcontrol: 'angleopenloopcontrol'
		}
	},
	torqueController: {
		values: ['voltage', 'estimatedcurrent', 'dccurrent', 'foccurrent'],
		aliases: {
			voltage: 'voltage',
			estimatedcurrent: 'estimatedcurrent',
			dccurrent: 'dccurrent', dccurrent_control: 'dccurrent',
			foccurrent: 'foccurrent'
		}
	},
	focModulation: {
		values: ['sinepwm', 'trapezoid120', 'trapezoid150', 'spacevectorpwm'],
		aliases: { sine: 'sinepwm', sinepwm: 'sinepwm', trapezoid120: 'trapezoid120', trapezoid150: 'trapezoid150', svm: 'spacevectorpwm', spacevector: 'spacevectorpwm', spacevectorpwm: 'spacevectorpwm' }
	},
	sensorDirection: {
		values: ['', 'Direction::CW', 'Direction::CCW'],
		aliases: { cw: 'Direction::CW', ccw: 'Direction::CCW', 'direction::cw': 'Direction::CW', 'direction::ccw': 'Direction::CCW' }
	}
};

const BOOLEAN_FIELDS = new Set(['commander', 'monitoring', 'disableDebug', 'skipAlign']);
const ENUM_FIELDS = new Set(Object.keys(ENUMS));

/**
 * Merges a partial (possibly externally supplied) configuration into the default
 * state. Unknown fields are ignored; numbers are converted to strings; enum values
 * are matched case/format-insensitively ("B-G431B-ESC1" -> "bg431besc1").
 */
export function normalizeState(input) {
	const out = createDefaultState();
	if (!input || typeof input !== 'object') return out;

	for (const key of Object.keys(out)) {
		if (!(key in input)) continue;
		const raw = input[key];
		if (raw === undefined || raw === null) continue;

		if (BOOLEAN_FIELDS.has(key)) {
			out[key] = raw === true || raw === 'true' || raw === 1;
			continue;
		}

		const str = (typeof raw === 'number' || typeof raw === 'boolean') ? String(raw) : String(raw).trim();

		if (ENUM_FIELDS.has(key)) {
			const def = ENUMS[key];
			const lower = str.toLowerCase();
			const compact = lower.replace(/[^a-z0-9:]/g, '');
			const match = def.values.find(v => v.toLowerCase() === lower)
				?? def.values.find(v => v.toLowerCase().replace(/[^a-z0-9]/g, '') === compact.replace(/[^a-z0-9]/g, ''))
				?? def.aliases[lower] ?? def.aliases[compact];
			if (match !== undefined) out[key] = match;
			continue;
		}

		out[key] = str;
	}
	return out;
}
