<script lang="ts">
	import { getState, setCurrentBoard, setCurrentSenseType, setSkipAlign, isBldc, isStepper, isHybrid, hasCurrentSense } from '$lib/stores/generator.svelte.ts';
	import type { CurrentBoard, CurrentSenseType } from '$lib/types';

	const s = $derived(getState());

	const boardOptions = $derived([
		{ value: 'other' as CurrentBoard, label: 'Other', visible: true },
		{ value: 'simplefocshield' as CurrentBoard, label: 'SimpleFOCShield', visible: isBldc() || isHybrid() },
		{ value: 'bg431besc1' as CurrentBoard, label: 'B-G431B-ESC1', visible: isBldc() || isHybrid() }
	]);

	function handleBoardChange(e: Event) {
		setCurrentBoard((e.target as HTMLSelectElement).value as CurrentBoard);
	}

	function handleTypeChange(type: CurrentSenseType) {
		setCurrentSenseType(s.currentSenseType === type ? null : type);
	}

	const showOther = $derived(s.currentBoard === 'other');
	const showInlinePins = $derived(showOther && s.currentSenseType === 'inline');
	const showLowsidePins = $derived(showOther && s.currentSenseType === 'lowside');
	const showShieldPins = $derived(s.currentBoard === 'simplefocshield');
	const showSkipAlign = $derived(hasCurrentSense());
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/current_sense" target="_blank" rel="noopener noreferrer">
		What type of current sensing are you using or what board are you using?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div>
	<div class="buttons">
		{#if showOther}
			<span class="field-pair" title="No current sensing. Torque control is limited to voltage or estimated_current."><input type="radio" id="nonec" name="current" checked={s.currentSenseType === 'nonec'} onclick={() => handleTypeChange('nonec')}> <label for="nonec">None</label></span>

			<span class="field-pair" title="Inline current sensing: shunt resistors in series with the motor phases. Requires current sense amplifiers."><input type="radio" id="inline" name="current" checked={s.currentSenseType === 'inline'} onclick={() => handleTypeChange('inline')}> <label for="inline">Inline</label></span>

			<span class="field-pair" title="Low-side current sensing: shunt resistors between the driver low-side switches and ground."><input type="radio" id="lowside" name="current" checked={s.currentSenseType === 'lowside'} onclick={() => handleTypeChange('lowside')}> <label for="lowside">Low-side</label></span>
					{/if}
	<div style="flex-basis: 100%; margin-top: 4px;">		<label for="currentboardselector" title="Pick a known board to preconfigure its current sensing, or 'Other' to enter shunt/gain/pins yourself.">Board selector:</label>
		<select id="currentboardselector" value={s.currentBoard} onchange={handleBoardChange} title="Pick a known board to preconfigure its current sensing, or 'Other' to enter shunt/gain/pins yourself.">
			{#each boardOptions.filter(o => o.visible) as { value, label }}
				<option {value}>{label}</option>
			{/each}
		</select>
	</div></div>
	<div class="settings">
		<!-- Inline -->
		{#if showInlinePins}
			<div>
								<div class="space">
					<span class="field-pair" title="Shunt resistor value in Ohm [Ω], e.g. 0.01."><label for="shunti">Shunt resistance:</label> <input type="text" id="shunti" bind:value={s.shuntI}></span>
					<span class="field-pair" title="Gain of the current sense amplifier (V/V), e.g. 50 for INA240A1."><label for="gaini">Gain:</label> <input type="text" id="gaini" bind:value={s.gainI}></span>
				</div>
				<div>
					<span class="field-pair" title="ADC pin measuring the current of phase A."><label for="currentai">ADC pin phase A:</label> <input type="text" id="currentai" bind:value={s.currentAI}></span>
					<span class="field-pair" title="ADC pin measuring the current of phase B."><label for="currentbi">ADC pin phase B:</label> <input type="text" id="currentbi" bind:value={s.currentBI}></span>
					{#if isBldc() || isHybrid()}
						<span class="field-pair" title="Optional ADC pin measuring the current of phase C (for 3-phase motors)."><label for="currentci">(ADC pin phase C):</label> <input type="text" id="currentci" bind:value={s.currentCI}></span>
					{/if}
				</div>
								{#if isBldc() || isHybrid()}
					<img src="images/imginlinebldc.png" alt="inline" style="height: 325px">
				{/if}
				{#if isStepper()}
					<img src="images/imginlinestepper.png" alt="inline" style="height: 325px">
				{/if}
			</div>
		{/if}

		<!-- Lowside -->
		{#if showLowsidePins}
			<div>
								<div class="space">
					<span class="field-pair" title="Shunt resistor value in Ohm [Ω], e.g. 0.003."><label for="shuntl">Shunt resistance:</label> <input type="text" id="shuntl" bind:value={s.shuntL}></span>
					<span class="field-pair" title="Gain of the current sense amplifier (V/V)."><label for="gainl">Gain:</label> <input type="text" id="gainl" bind:value={s.gainL}></span>
				</div>
				<div>
					<span class="field-pair" title="ADC pin measuring the current of phase A."><label for="currental">ADC pin phase A:</label> <input type="text" id="currental" bind:value={s.currentAL}></span>
					<span class="field-pair" title="ADC pin measuring the current of phase B."><label for="currentbl">ADC pin phase B:</label> <input type="text" id="currentbl" bind:value={s.currentBL}></span>
					{#if isBldc() || isHybrid()}
						<span class="field-pair" title="Optional ADC pin measuring the current of phase C (for 3-phase motors)."><label for="currentcl">(ADC pin phase C):</label> <input type="text" id="currentcl" bind:value={s.currentCL}></span>
					{/if}
				</div>
								{#if isBldc() || isHybrid()}
					<img src="images/imglowsidebldc.png" alt="lowside" style="height: 425px">
				{/if}
				{#if isStepper()}
					<img src="images/imglowsidestepper.png" alt="lowside" style="height: 425px">
				{/if}
			</div>
		{/if}

		<!-- SimpleFOCShield current -->
		{#if showShieldPins}
			<div>
								<div class="space">
					<span class="field-pair" title="ADC pin connected to the SimpleFOCShield phase A current output."><label for="currentas">ADC pin phase A:</label> <input type="text" id="currentas" bind:value={s.currentAS}></span>
					<span class="field-pair" title="ADC pin connected to the SimpleFOCShield phase B current output."><label for="currentbs">ADC pin phase B:</label> <input type="text" id="currentbs" bind:value={s.currentBS}></span>
				</div>
								{#if isBldc() || isHybrid()}
					<img src="images/imginlinebldc.png" alt="inline" style="height: 325px">
				{/if}
				{#if isStepper()}
					<img src="images/imginlinestepper.png" alt="inline" style="height: 325px">
				{/if}
			</div>
		{/if}

		<!-- B-G431B-ESC1 fixed pins note -->
		{#if s.currentBoard === 'bg431besc1'}
			<div>
				<p style="margin: 0;">The current sensing of the B-G431B-ESC1 (shunt, gain and ADC pins) is fixed by the board and is filled in automatically.</p>
			</div>
		{/if}

		<!-- Skip align option -->
		{#if showSkipAlign}
			<div>
								<span class="field-pair" title="Skip the current sense alignment during initFOC(). Enable this only if you know the phase order and current direction are already correct (e.g. when using the board's internal current sensing)."><input type="checkbox" id="skipalign" checked={s.skipAlign} onchange={(e) => setSkipAlign((e.target as HTMLInputElement).checked)}> <label for="skipalign">Skip current sense alignment</label></span>
			</div>
		{/if}
	</div>
</div>
