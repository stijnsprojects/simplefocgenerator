// Type definitions for SimpleFOCGenerator state

export type MotorType = 'bldc' | 'stepper' | 'hybrid';
export type DriverBoard = 'other' | 'simplefocshield' | 'simplefocmini' | 'bg431besc1' | 'l298n';
export type PwmDriverType = '3pwm' | '6pwm' | '2pwm4' | '2pwm2' | '4pwm';
export type SensorType = 'nones' | 'encoder' | 'halleffect' | 'spi' | 'i2c' | 'analog' | 'pwm';
export type SpiSensorType = 'other' | 'as5147' | 'ma730';
export type I2cSensorType = 'other' | 'as5600' | 'as5048';
export type PwmSensorMode = 'blocking' | 'interrupting';
export type CurrentBoard = 'other' | 'simplefocshield' | 'bg431besc1';
export type CurrentSenseType = 'nonec' | 'inline' | 'lowside';
export type MotionControllerType =
	| 'torquecontrol'
	| 'velocitycontrol'
	| 'anglecontrol'
	| 'anglenocascadecontrol'
	| 'customcontrol'
	| 'velocityopenloopcontrol'
	| 'angleopenloopcontrol';
export type TorqueControllerType = 'voltage' | 'estimatedcurrent' | 'dccurrent' | 'foccurrent';
export type FocModulationType = 'sinepwm' | 'trapezoid120' | 'trapezoid150' | 'spacevectorpwm';
export type SensorDirectionValue = '' | 'Direction::CW' | 'Direction::CCW';

export interface GeneratorState {
	// Motor
	motorType: MotorType | null;
	polePairs: string;
	phaseResistance: string;
	kvRating: string;
	inductance: string;       // BLDC Lq
	inductanceBldcD: string;  // BLDC Ld
	inductanceD: string;      // Stepper/Hybrid only
	inductanceQ: string;      // Stepper/Hybrid only
	voltageLimit: string;
	velocityLimit: string;
	voltageAlign: string;
	velocityIndex: string;
	sensorOffset: string;
	zeroElectricOffset: string;
	sensorDirection: SensorDirectionValue;
	currentLimit: string;

	// Driver
	driverBoard: DriverBoard;
	pwmDriverType: PwmDriverType | null;
	// 3PWM pins
	pwmA: string; pwmB: string; pwmC: string; enable3pwm: string;
	// 6PWM pins
	pwmAh: string; pwmAl: string; pwmBh: string; pwmBl: string; pwmCh: string; pwmCl: string; enable6pwm: string;
	// 2PWM4 pins
	pwm1: string; phase1a: string; phase1b: string; pwm2: string; phase2a: string; phase2b: string; enable2pwm41: string; enable2pwm42: string;
	// 2PWM2 pins
	pwmPhase1: string; dirPhase1: string; pwmPhase2: string; dirPhase2: string; enable2pwm21: string; enable2pwm22: string;
	// 4PWM pins
	pwm1a: string; pwm1b: string; pwm2a: string; pwm2b: string; enable4pwm1: string; enable4pwm2: string;
	// Common driver
	psuVoltage: string;
	driverVoltageLimit: string;

	// Sensor
	sensorType: SensorType | null;
	spiSensorType: SpiSensorType;
	i2cSensorType: I2cSensorType;
	pwmSensorMode: PwmSensorMode;
	// Encoder
	encA: string; encB: string; encI: string; ppr: string;
	// Hall
	hallA: string; hallB: string; hallC: string; hallPolePairs: string;
	// SPI generic
	cs: string; resSpi: string; spiReg: string;
	// SPI AS5147
	csAs5147: string;
	// SPI MA730
	csMa730: string;
	// I2C generic
	address: string; resI2c: string; i2cReg: string; msbReg: string;
	// Analog
	analogPin: string; minVal: string; maxVal: string;
	// PWM sensor
	pwmPin: string; tMin: string; tMax: string;

	// Current sense
	currentBoard: CurrentBoard;
	currentSenseType: CurrentSenseType | null;
	// Inline
	shuntI: string; gainI: string; currentAI: string; currentBI: string; currentCI: string;
	// Lowside
	shuntL: string; gainL: string; currentAL: string; currentBL: string; currentCL: string;
	// SimpleFOCShield current
	currentAS: string; currentBS: string;
	skipAlign: boolean;

	// Motion controller
	motionController: MotionControllerType | null;
	pVel: string; iVel: string; dVel: string;
	pAngle: string;
	velFilter: string; velOutputRamp: string; velLimit: string; velSampling: string;
	feedForwardVelocity: string; feedForwardCurrentQ: string; feedForwardCurrentD: string;
	feedForwardVoltageQ: string; feedForwardVoltageD: string;
	motionDownsampling: string;

	// Torque controller
	torqueController: TorqueControllerType | null;

	// FOC modulation
	focModulation: FocModulationType | null;

	// Extras
	commander: boolean;
	monitoring: boolean;
	monitorVariables: string;
	monitorDownsample: string;
	monitorDecimals: string;
	monitorSeparator: string;
	monitorStartChar: string;
	monitorEndChar: string;
	disableDebug: boolean;
}
