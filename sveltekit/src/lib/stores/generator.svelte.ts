import type { GeneratorState, MotorType, SensorType, PwmDriverType, MotionControllerType, TorqueControllerType, FocModulationType, CurrentSenseType, DriverBoard, CurrentBoard, SpiSensorType, I2cSensorType, PwmSensorMode, SensorDirectionValue } from '$lib/types';
import {
	createDefaultState,
	hasCurrentSense as hasCurrentSenseState,
	hasSensor as hasSensorState,
	isBldc as isBldcState,
	isStepper as isStepperState,
	isHybrid as isHybridState,
	motorSelected as motorSelectedState
} from '$lib/codegen.js';

	// ============================================================
	// SINGLE SOURCE OF TRUTH — Svelte 5 module-level $state
	// All UI is derived from this state. No DOM queries, no
	// programmatic .checked manipulation. When state changes,
	// all subscribing components re-render consistently.
	//
	// KEY FIX: The old vanilla JS bug (hidden-but-still-checked
	// radio buttons leaving stale code output) is structurally
	// impossible here. Hidden sections don't exist in the DOM,
	// and code output is derived from this state — not from
	// which elements happen to be visible.
	// ============================================================

	const state = $state<GeneratorState>(createDefaultState());

	// ---- Read-only access ----
	export function getState(): GeneratorState { return state; }

	// ---- Derived helpers (plain functions) ----
	export function hasCurrentSense(): boolean { return hasCurrentSenseState(state); }
	export function hasSensor(): boolean { return hasSensorState(state); }
	export function isBldc(): boolean { return isBldcState(state); }
	export function isStepper(): boolean { return isStepperState(state); }
	export function isHybrid(): boolean { return isHybridState(state); }
	export function motorSelected(): boolean { return motorSelectedState(state); }

	// ---- Mutations (all accept null for deselection) ----
	export function setMotorType(type: MotorType | null) {
		if (type === null) { Object.assign(state, createDefaultState()); return; }
		Object.assign(state, createDefaultState());
		state.motorType = type;
	}
	export function setDriverBoard(board: DriverBoard) {
		state.driverBoard = board;
		if (board !== 'other') state.pwmDriverType = null;
	}
	export function setPwmDriverType(type: PwmDriverType | null) { state.pwmDriverType = type; }
	export function setSensorType(type: SensorType | null) {
		state.sensorType = type;
		const noSensor = type === null || type === 'nones';
		if (noSensor && state.motionController && !['velocityopenloopcontrol', 'angleopenloopcontrol'].includes(state.motionController))
			state.motionController = null;
		if (!noSensor && state.motionController && ['velocityopenloopcontrol', 'angleopenloopcontrol'].includes(state.motionController))
			state.motionController = null;
	}
	export function setSpiSensorType(type: SpiSensorType) { state.spiSensorType = type; }
	export function setI2cSensorType(type: I2cSensorType) { state.i2cSensorType = type; }
	export function setPwmSensorMode(mode: PwmSensorMode) { state.pwmSensorMode = mode; }
	export function setSensorDirection(val: SensorDirectionValue) { state.sensorDirection = val; }
	export function setCurrentBoard(board: CurrentBoard) {
		state.currentBoard = board;
		if (board !== 'other') state.currentSenseType = null;
	}
	export function setCurrentSenseType(type: CurrentSenseType | null) {
		state.currentSenseType = type;
		if (type === 'nonec') state.skipAlign = false;
	}
	export function setSkipAlign(val: boolean) { state.skipAlign = val; }
	export function setMotionController(type: MotionControllerType | null) { state.motionController = type; }
	export function setTorqueController(type: TorqueControllerType | null) { state.torqueController = type; }
	export function setFocModulation(type: FocModulationType | null) { state.focModulation = type; }
	export function setCommander(val: boolean) { state.commander = val; }
	export function setMonitoring(val: boolean) {
		state.monitoring = val;
		if (!val) {
			state.monitorVariables = ''; state.monitorDownsample = ''; state.monitorDecimals = '';
			state.monitorSeparator = ''; state.monitorStartChar = ''; state.monitorEndChar = '';
			state.disableDebug = false;
		}
	}
	export function setDisableDebug(val: boolean) { state.disableDebug = val; }

