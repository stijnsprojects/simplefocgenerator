<script lang="ts">
	import { getState, setMotionController, hasSensor } from '$lib/stores/generator.svelte.ts';
	import type { MotionControllerType } from '$lib/types';

	const s = $derived(getState());
	const hasSensorVal = $derived(hasSensor());

	const sensorOptions: { id: MotionControllerType; label: string; title: string }[] = [
		{ id: 'torquecontrol', label: 'Torque (default)', title: 'Direct torque control — the target is a torque (voltage or current depending on the torque controller).' },
		{ id: 'velocitycontrol', label: 'Velocity', title: 'Closed-loop velocity control using the velocity PID controller.' },
		{ id: 'anglecontrol', label: 'Angle / position', title: 'Closed-loop position control: angle P controller feeding the velocity PID (cascade).' },
		{ id: 'anglenocascadecontrol', label: 'Angle / position (no cascade)', title: 'Closed-loop position control with a single P controller — no velocity PID cascade.' },
		{ id: 'customcontrol', label: 'Custom (advanced)', title: 'Use your own control function: float customMotionControl(FOCMotor* motor).' }
	];

	const openLoopOptions: { id: MotionControllerType; label: string; title: string }[] = [
		{ id: 'velocityopenloopcontrol', label: 'Velocity open-loop', title: 'Open-loop velocity control — no sensor needed.' },
		{ id: 'angleopenloopcontrol', label: 'Angle / position open-loop', title: 'Open-loop position control — no sensor needed.' }
	];

	function handleChange(type: MotionControllerType) {
		setMotionController(s.motionController === type ? null : type);
	}

	const showVelPid = $derived(s.motionController && ['velocitycontrol', 'anglecontrol', 'anglenocascadecontrol', 'customcontrol'].includes(s.motionController));
	const showAngleP = $derived(s.motionController && ['anglecontrol', 'anglenocascadecontrol', 'customcontrol'].includes(s.motionController));
	const showAdvancedPid = $derived(s.motionController && ['velocitycontrol', 'anglecontrol', 'anglenocascadecontrol', 'customcontrol'].includes(s.motionController));
	const showFeedForward = $derived(s.motionController && ['velocitycontrol', 'anglecontrol', 'anglenocascadecontrol', 'customcontrol'].includes(s.motionController));
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/motion_control" target="_blank" rel="noopener noreferrer">
		What type of motion controller do you want to use?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div class="buttons">
	<div>
		{#if hasSensorVal}
			{#each sensorOptions as { id, label, title }}
				<span class="field-pair" title={title}><input type="radio" id={id} name="motioncontroller" checked={s.motionController === id} onclick={() => handleChange(id)}> <label for={id} title={title}>{label}</label></span>
			{/each}
		{:else}
			{#each openLoopOptions as { id, label, title }}
				<span class="field-pair" title={title}><input type="radio" id={id} name="motioncontroller" checked={s.motionController === id} onclick={() => handleChange(id)}> <label for={id} title={title}>{label}</label></span>
			{/each}
		{/if}
	</div>
</div>

{#if s.motionController}
	<div class="settings">
		<!-- Velocity PID -->
		{#if showVelPid}
			<div>
								<label for="pvel" title="Velocity PID proportional gain. Default 0.5.">Velocity PID controller: K<sub>P</sub>:</label>
				<input type="text" id="pvel" bind:value={s.pVel} title="Velocity PID proportional gain. Default 0.5.">
				<label for="ivel" title="Velocity PID integral gain. Default 10.">K<sub>I</sub>:</label>
				<input type="text" id="ivel" bind:value={s.iVel} title="Velocity PID integral gain. Default 10.">
				<label for="dvel" title="Velocity PID derivative gain. Default 0.">K<sub>D</sub>:</label>
				<input type="text" id="dvel" bind:value={s.dVel} title="Velocity PID derivative gain. Default 0.">
			</div>
		{/if}

		<!-- Angle P -->
		{#if showAngleP}
			<div>
								<span class="field-pair" title="Proportional gain of the angle (position) P controller. Default 20."><label for="pangle">Angle / position P controller P value:</label> <input type="text" id="pangle" bind:value={s.pAngle}></span>
			</div>
		{/if}

		<!-- Advanced PID params -->
		{#if showAdvancedPid}
			<div>
								<span class="field-pair" title="Velocity low-pass filter time constant Tf in seconds [s]. Default 0.005 s. Lower = less lag but noisier velocity."><label for="velfilter">Velocity low-pass filter Tf:</label> <input type="text" id="velfilter" bind:value={s.velFilter}></span>
				<span class="field-pair" title="Maximum change rate of the PID output (jerk limiting), in output units per second."><label for="veloutputramp">PID output ramp:</label> <input type="text" id="veloutputramp" bind:value={s.velOutputRamp}></span>
				<span class="field-pair" title="Maximum output value (limit) of the velocity PID controller."><label for="vellimit">PID limit:</label> <input type="text" id="vellimit" bind:value={s.velLimit}></span>
				<span class="field-pair" title="Fixed PID sampling time Ts in seconds [s]. Leave empty to measure the elapsed time automatically."><label for="velsampling">PID sampling time:</label> <input type="text" id="velsampling" bind:value={s.velSampling}></span>
			</div>
		{/if}

		<!-- Feed-forward -->
		{#if showFeedForward}
			<div>
								<span class="field-pair" title="Velocity feed-forward term: added to the velocity target (rad/s)."><label for="feedforwardvelocity">Velocity feed-forward:</label> <input type="text" id="feedforwardvelocity" bind:value={s.feedForwardVelocity}></span>
				<span class="field-pair" title="Current feed-forward on the q-axis in Ampere [A]."><label for="feedforwardcurrentq">Current feed-forward q:</label> <input type="text" id="feedforwardcurrentq" bind:value={s.feedForwardCurrentQ}></span>
				<span class="field-pair" title="Current feed-forward on the d-axis in Ampere [A]."><label for="feedforwardcurrentd">Current feed-forward d:</label> <input type="text" id="feedforwardcurrentd" bind:value={s.feedForwardCurrentD}></span>
				<span class="field-pair" title="Voltage feed-forward on the q-axis in Volt [V]."><label for="feedforwardvoltageq">Voltage feed-forward q:</label> <input type="text" id="feedforwardvoltageq" bind:value={s.feedForwardVoltageQ}></span>
				<span class="field-pair" title="Voltage feed-forward on the d-axis in Volt [V]."><label for="feedforwardvoltaged">Voltage feed-forward d:</label> <input type="text" id="feedforwardvoltaged" bind:value={s.feedForwardVoltageD}></span>
			</div>
		{/if}

		<!-- Motion downsampling -->
		<div>
						<span class="field-pair" title="Only run the motion control loop every N calls of move() (0 = every call). Useful to offload the CPU."><label for="motiondownsampling">Motion downsampling:</label> <input type="text" id="motiondownsampling" bind:value={s.motionDownsampling}></span>
		</div>
	</div>
{/if}
