<script lang="ts">
	import { getState } from '$lib/stores/generator.svelte.ts';
	import type { GeneratorState } from '$lib/types';

	let importMsg = $state('');
	let importOk = $state(false);
	let fileInput: HTMLInputElement;

	function doExport() {
		const state = getState();
		const json = JSON.stringify(state, null, 2);
		const blob = new Blob([json], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'simplefoc-config.json';
		a.click();
		URL.revokeObjectURL(url);
		importMsg = '';
	}

	function doImport() {
		fileInput?.click();
	}

	function handleFile(e: Event) {
		importMsg = '';
		importOk = false;
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = () => {
			try {
				const data = JSON.parse(reader.result as string);
				if (!isValidState(data)) {
					importMsg = 'Invalid config file: unrecognized format.';
					return;
				}
				const state = getState();
				Object.assign(state, data);
				importMsg = 'Configuration imported!';
				importOk = true;
				setTimeout(() => { importMsg = ''; importOk = false; }, 3000);
			} catch {
				importMsg = 'Could not parse file. Make sure it is valid JSON.';
			}
		};
		reader.readAsText(file);
		// Reset so re-selecting the same file works
		(e.target as HTMLInputElement).value = '';
	}

	function isValidState(data: any): data is GeneratorState {
		// Basic structural check — must have known top-level fields
		return data && typeof data === 'object'
			&& typeof data.motorType !== 'undefined'
			&& typeof data.driverBoard === 'string'
			&& typeof data.sensorType !== 'undefined';
	}
</script>

<div class="import-export">
	<button class="ie-btn" onclick={doExport} title="Download current settings as JSON">
		<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
		Export
	</button>
	<button class="ie-btn" onclick={doImport} title="Load settings from a JSON file">
		<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
		Import
	</button>
	<input type="file" accept=".json" bind:this={fileInput} onchange={handleFile} style="display:none" aria-label="Import configuration">
	{#if importMsg}
		<span class="ie-msg" class:ie-ok={importOk}>{importMsg}</span>
	{/if}
</div>

<style>
	.import-export {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 12px;
	}

	.ie-btn {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-family: 'Roboto', sans-serif;
		font-size: 13px;
		padding: 5px 12px;
		border: 1px solid var(--input-border);
		border-radius: 6px;
		background: var(--btn-bg);
		color: var(--text);
		cursor: pointer;
	}

	.ie-btn:hover {
		background: var(--btn-hover);
	}

	.ie-msg {
		font-size: 13px;
		color: #c0392b;
	}

	.ie-msg.ie-ok {
		color: #27ae60;
	}
</style>
