<script lang="ts">
	import { getState, setTorqueController, hasCurrentSense } from '$lib/stores/generator.svelte.ts';
	import type { TorqueControllerType } from '$lib/types';

	const s = $derived(getState());

	const torqueOptions: { id: TorqueControllerType; label: string; title: string; needCurrentSense: boolean }[] = [
		{ id: 'voltage', label: 'Voltage (default)', title: 'Voltage torque control (default) — no current sensing needed.', needCurrentSense: false },
		{ id: 'estimatedcurrent', label: 'Estimated current', title: 'Model-based current estimation using phase resistance and KV — no current sensing needed, but R and KV must be set.', needCurrentSense: false },
		{ id: 'dccurrent', label: 'DC current', title: 'DC current control (one current magnitude) — requires current sensing.', needCurrentSense: true },
		{ id: 'foccurrent', label: 'FOC current', title: 'FOC current control (dq PI controllers) — requires current sensing.', needCurrentSense: true }
	];

	function handleChange(type: TorqueControllerType) {
		setTorqueController(s.torqueController === type ? null : type);
	}
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/torque_control" target="_blank" rel="noopener noreferrer">
		What type of torque controller do you want to use?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div class="buttons">
	{#each torqueOptions as { id, label, title, needCurrentSense }}
		{#if !needCurrentSense || hasCurrentSense()}
			<span class="field-pair" title={title}><input type="radio" id={id} name="torquecontroller" checked={s.torqueController === id} onclick={() => handleChange(id)}> <label for={id} title={title}>{label}</label></span>
		{/if}
	{/each}
</div>
