<script lang="ts">
	import { getState, setDriverBoard, setPwmDriverType, isBldc, isStepper, isHybrid } from '$lib/stores/generator.svelte.ts';
	import type { DriverBoard, PwmDriverType } from '$lib/types';

	const s = $derived(getState());

	const boardOptions = $derived([
		{ value: 'other' as DriverBoard, label: 'Other', visible: true },
		{ value: 'simplefocshield' as DriverBoard, label: 'SimpleFOCShield', visible: isBldc() || isHybrid() },
		{ value: 'simplefocmini' as DriverBoard, label: 'SimpleFOCMini', visible: isBldc() || isHybrid() },
		{ value: 'bg431besc1' as DriverBoard, label: 'B-G431B-ESC1', visible: isBldc() || isHybrid() },
		{ value: 'l298n' as DriverBoard, label: 'L298N', visible: isStepper() }
	]);

	function handleBoardChange(e: Event) {
		setDriverBoard((e.target as HTMLSelectElement).value as DriverBoard);
	}

	const showOtherDriver = $derived(s.driverBoard === 'other');
	const showPwmForBldc = $derived(showOtherDriver && (isBldc() || isHybrid()));
	const showPwmForStepper = $derived(showOtherDriver && isStepper());

	const bldcPwmOptions: { id: PwmDriverType; label: string; title: string }[] = [
		{ id: '3pwm', label: 'BLDC Driver 3 PWM', title: '3-PWM BLDC driver: one PWM pin per phase (e.g. L6234, DRV8313).' },
		{ id: '6pwm', label: 'BLDC Driver 6 PWM', title: '6-PWM BLDC driver: high-side and low-side PWM pins for each of the 3 phases (e.g. DRV8302).' }
	];

	const stepperPwmOptions: { id: PwmDriverType; label: string; title: string }[] = [
		{ id: '2pwm4', label: 'Stepper Driver 2 PWM 4 DIR (1 PWM and 2 IN per phase)', title: 'Stepper driver with 1 PWM pin and 2 direction/IN pins per phase (e.g. DRV8825-style IN1/IN2 inputs).' },
		{ id: '2pwm2', label: 'Stepper Driver 2 PWM 2 DIR (1 PWM and 1 DIR per phase)', title: 'Stepper driver with 1 PWM pin and 1 DIR pin per phase.' },
		{ id: '4pwm', label: 'Stepper Driver 4 PWM', title: 'Stepper driver with 2 PWM pins per phase (e.g. L298N).' }
	];

	function handlePwmChange(type: PwmDriverType) {
		setPwmDriverType(s.pwmDriverType === type ? null : type);
	}

	const show3Pwm = $derived(s.pwmDriverType === '3pwm' || ['simplefocshield', 'simplefocmini'].includes(s.driverBoard));
	const show6Pwm = $derived(s.pwmDriverType === '6pwm' || s.driverBoard === 'bg431besc1');
	const show6PwmPins = $derived(show6Pwm && s.driverBoard !== 'bg431besc1');
	const show2Pwm4 = $derived(s.pwmDriverType === '2pwm4');
	const show2Pwm2 = $derived(s.pwmDriverType === '2pwm2');
	const show4Pwm = $derived(s.pwmDriverType === '4pwm' || s.driverBoard === 'l298n');
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/drivers_config" target="_blank" rel="noopener noreferrer">
		What driver type do you want to use or what board are you using?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div>
	<div class="buttons">
		{#if showOtherDriver}
			<!-- PWM driver type radio buttons -->
			{#if showPwmForBldc}
				{#each bldcPwmOptions as { id, label, title }}
					<span class="field-pair" title={title}><input type="radio" id={id} name="driver" checked={s.pwmDriverType === id} onclick={() => handlePwmChange(id)}> <label for={id} title={title}>{label}</label></span>
				{/each}
				<br><br>
			{/if}
			{#if showPwmForStepper}
				{#each stepperPwmOptions as { id, label, title }}
					<span class="field-pair" title={title}><input type="radio" id={id} name="driver" checked={s.pwmDriverType === id} onclick={() => handlePwmChange(id)}> <label for={id} title={title}>{label}</label></span>
				{/each}
				<br><br>
			{/if}
		{/if}

		<!-- Board selector -->	<div style="flex-basis: 100%; margin-top: 4px;">		<label for="boardselector" title="Pick a known board to preconfigure the pins/current sensing, or 'Other' to enter your own driver pins.">Board selector:</label>
		<select id="boardselector" value={s.driverBoard} onchange={handleBoardChange} title="Pick a known board to preconfigure the pins/current sensing, or 'Other' to enter your own driver pins.">
			{#each boardOptions.filter(o => o.visible) as { value, label }}
				<option {value}>{label}</option>
			{/each}
		</select>
	</div></div>
	<div class="settings">
		<!-- 3PWM / SimpleFOCShield / SimpleFOCMini -->
		{#if show3Pwm}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the phase A PWM input of the driver."><label for="pwma">PWM pin phase A:</label> <input type="text" id="pwma" bind:value={s.pwmA}></span>
					<span class="field-pair" title="Microcontroller pin connected to the phase B PWM input of the driver."><label for="pwmb">PWM pin phase B:</label> <input type="text" id="pwmb" bind:value={s.pwmB}></span>
					<span class="field-pair" title="Microcontroller pin connected to the phase C PWM input of the driver."><label for="pwmc">PWM pin phase C:</label> <input type="text" id="pwmc" bind:value={s.pwmC}></span>
				</div>
				<span class="field-pair" title="Optional enable pin of the driver (active high). Leave empty if the driver has no enable pin or it is hard-wired."><label for="enable3pwm">(Enable pin):</label> <input type="text" id="enable3pwm" bind:value={s.enable3pwm}></span>
								<img src="images/img3pwm.png" alt="3pwm" style="height: 250px">
			</div>
		{/if}

		<!-- 6PWM / B-G431B-ESC1 -->
		{#if show6PwmPins}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the high-side PWM input of phase A."><label for="pwmah">PWM high pin phase A:</label> <input type="text" id="pwmah" bind:value={s.pwmAh}></span>
					<span class="field-pair" title="Microcontroller pin connected to the high-side PWM input of phase B."><label for="pwmbh">PWM high pin phase B:</label> <input type="text" id="pwmbh" bind:value={s.pwmBh}></span>
					<span class="field-pair" title="Microcontroller pin connected to the high-side PWM input of phase C."><label for="pwmch">PWM high pin phase C:</label> <input type="text" id="pwmch" bind:value={s.pwmCh}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the low-side PWM input of phase A."><label for="pwmal">PWM low pin phase A:</label> <input type="text" id="pwmal" bind:value={s.pwmAl}></span>
					<span class="field-pair" title="Microcontroller pin connected to the low-side PWM input of phase B."><label for="pwmbl">PWM low pin phase B:</label> <input type="text" id="pwmbl" bind:value={s.pwmBl}></span>
					<span class="field-pair" title="Microcontroller pin connected to the low-side PWM input of phase C."><label for="pwmcl">PWM low pin phase C:</label> <input type="text" id="pwmcl" bind:value={s.pwmCl}></span>
				</div>
				<span class="field-pair" title="Optional enable pin of the driver (active high). Leave empty if not used."><label for="enable6pwm">(Enable pin):</label> <input type="text" id="enable6pwm" bind:value={s.enable6pwm}></span>
								<img src="images/img6pwm.png" alt="6pwm" style="height: 250px">
			</div>
		{/if}

		<!-- 2PWM4 -->
		{#if show2Pwm4}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin of phase 1."><label for="pwm1">PWM 1:</label> <input type="text" id="pwm1" bind:value={s.pwm1}></span>
					<span class="field-pair" title="First direction/IN pin of phase 1 (IN1)."><label for="phase1a">IN 1 phase 1:</label> <input type="text" id="phase1a" bind:value={s.phase1a}></span>
					<span class="field-pair" title="Second direction/IN pin of phase 1 (IN2)."><label for="phase1b">IN 2 phase 1:</label> <input type="text" id="phase1b" bind:value={s.phase1b}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin of phase 2."><label for="pwm2">PWM 2:</label> <input type="text" id="pwm2" bind:value={s.pwm2}></span>
					<span class="field-pair" title="First direction/IN pin of phase 2 (IN1)."><label for="phase2a">IN 1 phase 2:</label> <input type="text" id="phase2a" bind:value={s.phase2a}></span>
					<span class="field-pair" title="Second direction/IN pin of phase 2 (IN2)."><label for="phase2b">IN 2 phase 2:</label> <input type="text" id="phase2b" bind:value={s.phase2b}></span>
				</div>
				<span class="field-pair" title="Optional enable pin for phase 1 (active high)."><label for="enable2pwm41">(Enable pin 1):</label> <input type="text" id="enable2pwm41" bind:value={s.enable2pwm41}></span>
				<span class="field-pair" title="Optional enable pin for phase 2 (active high)."><label for="enable2pwm42">(Enable pin 2):</label> <input type="text" id="enable2pwm42" bind:value={s.enable2pwm42}></span>
								<img src="images/img2pwm4.png" alt="2pwm4" style="height: 300px">
			</div>
		{/if}

		<!-- 2PWM2 -->
		{#if show2Pwm2}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin of phase 1."><label for="pwmphase1">PWM pin phase 1:</label> <input type="text" id="pwmphase1" bind:value={s.pwmPhase1}></span>
					<span class="field-pair" title="Microcontroller direction (DIR) pin of phase 1."><label for="dirphase1">DIR pin phase 1:</label> <input type="text" id="dirphase1" bind:value={s.dirPhase1}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin of phase 2."><label for="pwmphase2">PWM pin phase 2:</label> <input type="text" id="pwmphase2" bind:value={s.pwmPhase2}></span>
					<span class="field-pair" title="Microcontroller direction (DIR) pin of phase 2."><label for="dirphase2">DIR pin phase 2:</label> <input type="text" id="dirphase2" bind:value={s.dirPhase2}></span>
				</div>
				<span class="field-pair" title="Optional enable pin for phase 1 (active high)."><label for="enable2pwm21">(Enable pin 1):</label> <input type="text" id="enable2pwm21" bind:value={s.enable2pwm21}></span>
				<span class="field-pair" title="Optional enable pin for phase 2 (active high)."><label for="enable2pwm22">(Enable pin 2):</label> <input type="text" id="enable2pwm22" bind:value={s.enable2pwm22}></span>
								<img src="images/img2pwm2.png" alt="2pwm2" style="height: 300px">
			</div>
		{/if}

		<!-- 4PWM / L298N -->
		{#if show4Pwm}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin for phase 1 A (first half-bridge of phase 1)."><label for="pwm1a">PWM pin phase 1 A:</label> <input type="text" id="pwm1a" bind:value={s.pwm1a}></span>
					<span class="field-pair" title="Microcontroller PWM pin for phase 1 B (second half-bridge of phase 1)."><label for="pwm1b">PWM pin phase 1 B:</label> <input type="text" id="pwm1b" bind:value={s.pwm1b}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Microcontroller PWM pin for phase 2 A (first half-bridge of phase 2)."><label for="pwm2a">PWM pin phase 2 A:</label> <input type="text" id="pwm2a" bind:value={s.pwm2a}></span>
					<span class="field-pair" title="Microcontroller PWM pin for phase 2 B (second half-bridge of phase 2)."><label for="pwm2b">PWM pin phase 2 B:</label> <input type="text" id="pwm2b" bind:value={s.pwm2b}></span>
				</div>
				<span class="field-pair" title="Optional enable pin for phase 1 (active high). On an L298N this is usually ENA."><label for="enable4pwm1">(Enable pin 1):</label> <input type="text" id="enable4pwm1" bind:value={s.enable4pwm1}></span>
				<span class="field-pair" title="Optional enable pin for phase 2 (active high). On an L298N this is usually ENB."><label for="enable4pwm2">(Enable pin 2):</label> <input type="text" id="enable4pwm2" bind:value={s.enable4pwm2}></span>
								<img src="images/img4pwm.png" alt="4pwm" style="height: 250px">
			</div>
		{/if}

		<!-- B-G431B-ESC1 fixed pins note -->
		{#if s.driverBoard === 'bg431besc1'}
			<div>
				<p style="margin: 0;">The PWM pins of the B-G431B-ESC1 are fixed by the board and are filled in automatically.</p>
			</div>
		{/if}

		<!-- Common driver settings -->
		{#if show3Pwm || show6Pwm || show2Pwm4 || show2Pwm2 || show4Pwm}
			<div>
								<span class="field-pair" title="Power supply voltage feeding the driver in [V]. Default is 12 V. Used to compute the maximum phase voltage."><label for="psuvoltage">(Power supply voltage (default 12V)):</label> <input type="text" id="psuvoltage" bind:value={s.psuVoltage}></span>
				<span class="field-pair" title="Maximum voltage the driver may apply to the motor phases in [V]. Defaults to the power supply voltage."><label for="drivervoltagelimit">(Voltage limit):</label> <input type="text" id="drivervoltagelimit" bind:value={s.driverVoltageLimit}></span>
			</div>
		{/if}
	</div>
</div>
