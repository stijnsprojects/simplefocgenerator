<script lang="ts">
	import { getState, setMotorType, isBldc, isStepper, isHybrid, hasCurrentSense } from '$lib/stores/generator.svelte.ts';
	import type { MotorType } from '$lib/types';

	const s = $derived(getState());
	const motorTypes: { id: MotorType; label: string; title: string }[] = [
		{ id: 'bldc', label: 'BLDC', title: 'Brushless DC motor (3 phases)' },
		{ id: 'stepper', label: 'Stepper', title: '2-phase stepper motor' },
		{ id: 'hybrid', label: 'Hybrid stepper', title: 'Hybrid stepper motor (driven like a BLDC with 3 half-bridges)' }
	];

	const showCurrentLimit = $derived(hasCurrentSense() || s.torqueController === 'estimatedcurrent');

	function handleClick(type: MotorType) {
		if (s.motorType === type) {
			setMotorType(null);
		} else {
			setMotorType(type);
		}
	}
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/motors_config" target="_blank" rel="noopener noreferrer">
		What type of motor are you using?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div>
	<div class="buttons">
		{#each motorTypes as { id, label, title }}
			<span class="field-pair">
				<input
					type="radio"
					id={id}
					name="motor"
					checked={s.motorType === id}
					onclick={() => handleClick(id)}
				>
				<label for={id} title={title}>{label}</label>
			</span>
		{/each}
	</div>

	{#if s.motorType}
		<div class="settings">
			<!-- Common params -->
			<div>
				<span class="field-pair" title="Number of pole pairs (pole pairs, not poles). E.g. 7 for many gimbal motors, 11 for a hoverboard motor.">
					<label for="polepairs">Pole pairs:</label> <input type="text" id="polepairs" bind:value={s.polePairs}>
				</span>
				<span class="field-pair" title="Motor phase resistance in Ohm [Ω]. Optional here, but needed for estimated_current torque control and for motor characterisation.">
					<label for="phaseresistance">(Phase resistance):</label> <input type="text" id="phaseresistance" bind:value={s.phaseResistance}>
				</span>
				<span class="field-pair" title="Motor KV rating in rpm/V (1/K_bemf). Optional; used for back-EMF estimation / estimated_current torque control.">
					<label for="kvrating">(K<sub>v</sub> rating):</label> <input type="text" id="kvrating" bind:value={s.kvRating}>
				</span>

				{#if isBldc()}
					<span class="field-pair" title="Motor q-axis phase inductance in Henry [H]. Optional; used for current control tuning, decoupling and estimated_current.">
						<label for="inductance">(Inductance L<sub>q</sub>):</label> <input type="text" id="inductance" bind:value={s.inductance}>
					</span>
					<span class="field-pair" title="Motor d-axis phase inductance in Henry [H]. Optional; only needed for advanced current control (field weakening / decoupling).">
						<label for="inductancebldcd">(Inductance L<sub>d</sub>):</label> <input type="text" id="inductancebldcd" bind:value={s.inductanceBldcD}>
					</span>
				{/if}
				{#if isStepper() || isHybrid()}
					<span class="field-pair" title="Motor d-axis phase inductance in Henry [H]. Optional; used for current control tuning, decoupling and estimated_current.">
						<label for="inductanced">(Inductance L<sub>d</sub>):</label> <input type="text" id="inductanced" bind:value={s.inductanceD}>
					</span>
					<span class="field-pair" title="Motor q-axis phase inductance in Henry [H]. Optional; used for current control tuning, decoupling and estimated_current.">
						<label for="inductanceq">(Inductance L<sub>q</sub>):</label> <input type="text" id="inductanceq" bind:value={s.inductanceQ}>
					</span>
				{/if}
			</div>

			<!-- Limits -->
			<div>
				<span class="field-pair" title="Maximum voltage the motor may receive in [V]. Limits the q-axis voltage. Should be lower than or equal to the driver voltage limit. Good starting value for high-resistance motors: 1–3 V.">
					<label for="voltagelimit">(Voltage limit):</label> <input type="text" id="voltagelimit" bind:value={s.voltageLimit}>
				</span>
				<span class="field-pair" title="Maximum motor velocity in [rad/s]. Default is 20 rad/s. Limits the output of the position controller and open-loop velocity.">
					<label for="velocitylimit">(Velocity limit [rad/s] (default 20)):</label> <input type="text" id="velocitylimit" bind:value={s.velocityLimit}>
				</span>
			</div>

			<!-- Alignment params -->
			<div>
				<span class="field-pair" title="Voltage applied during sensor/driver alignment [V]. Default 3 V. Should be low for high-resistance motors.">
					<label for="voltagealign">(Voltage sensor align [V]):</label> <input type="text" id="voltagealign" bind:value={s.voltageAlign}>
				</span>
				<span class="field-pair" title="Velocity used to search for the encoder index pulse during initFOC() [rad/s]. Default 1 rad/s.">
					<label for="velocityindex">(Velocity index search [rad/s]):</label> <input type="text" id="velocityindex" bind:value={s.velocityIndex}>
				</span>
				<span class="field-pair" title="User-defined sensor zero offset in [rad].">
					<label for="sensoroffset">(Sensor offset [rad]):</label> <input type="text" id="sensoroffset" bind:value={s.sensorOffset}>
				</span>
				<span class="field-pair" title="Zero electric angle in [rad]. When set (with sensor direction), initFOC() skips the alignment procedure.">
					<label for="zeroelectricoffset">(Zero electric angle [rad]):</label> <input type="text" id="zeroelectricoffset" bind:value={s.zeroElectricOffset}>
				</span>
				<span class="field-pair" title="Direction of the motor relative to the sensor (CW or CCW). When set, initFOC() skips the direction detection.">
					<label for="sensordirection">(Sensor direction):</label> <select id="sensordirection" bind:value={s.sensorDirection}>
						<option value="">Select</option>
						<option value="Direction::CW">Direction::CW</option>
						<option value="Direction::CCW">Direction::CCW</option>
					</select>
				</span>
			</div>

			{#if showCurrentLimit}
				<div>
					<span class="field-pair" title="Maximum motor current in Ampere [A]. Default 2 A. Used by current-based torque control (estimated_current, dc_current, foc_current).">
						<label for="currentlimit">(Current limit (default 2A)):</label> <input type="text" id="currentlimit" bind:value={s.currentLimit}>
					</span>
				</div>
			{/if}
		</div>
	{/if}
</div>
