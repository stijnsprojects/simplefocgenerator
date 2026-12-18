<script lang="ts">
	import { getState, setFocModulation, isBldc, isHybrid, motorSelected, hasSensor } from '$lib/stores/generator.svelte.ts';
	import type { FocModulationType } from '$lib/types';

	const s = $derived(getState());
	const ready = $derived(motorSelected() && hasSensor());

	const allOptions = $derived([
		{ id: 'sinepwm' as FocModulationType, label: 'Sine PWM (default)', title: 'Sinusoidal PWM (default).', visible: true },
		{ id: 'trapezoid120' as FocModulationType, label: 'Trapezoid 120', title: 'Trapezoidal 120° modulation (6-step, BLDC only).', visible: isBldc() },
		{ id: 'trapezoid150' as FocModulationType, label: 'Trapezoid 150', title: 'Trapezoidal 150° modulation (BLDC only).', visible: isBldc() },
		{ id: 'spacevectorpwm' as FocModulationType, label: 'Space vector modulation (SVM)', title: 'Space vector modulation — better DC bus voltage utilisation.', visible: isBldc() || isHybrid() }
	]);

	function handleChange(type: FocModulationType) {
		setFocModulation(s.focModulation === type ? null : type);
	}
</script>

<a href="https://docs.simplefoc.com/bldcmotor#step-51-pwm-modulation-type" target="_blank" rel="noopener noreferrer">
	<h2 class="section-title">
		What type of FOC modulation do you want to use?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</h2>
</a>

<div class="buttons">
	{#if ready}
		{#each allOptions.filter(o => o.visible) as { id, label, title }}
			<span class="field-pair" title={title}><input type="radio" id={id} name="focmodulation" checked={s.focModulation === id} onclick={() => handleChange(id)}> <label for={id} title={title}>{label}</label></span>
		{/each}
	{:else}
		<p style="color: #888; font-style: italic; margin: 0;">
			Available after selecting a motor type and a closed-loop sensor.
		</p>
	{/if}
</div>
