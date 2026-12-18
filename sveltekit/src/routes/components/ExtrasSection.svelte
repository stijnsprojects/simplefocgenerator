<script lang="ts">
	import { getState, setCommander, setMonitoring, setDisableDebug } from '$lib/stores/generator.svelte.ts';

	const s = $derived(getState());
</script>

<h2 class="section-title">Select what you want to use:</h2>

<div class="buttons">
	<span class="field-pair" title="Add the Serial Commander interface: lets you send commands (target, tuning, …) over the serial port."><input type="checkbox" id="commander" checked={s.commander} onchange={(e) => setCommander((e.target as HTMLInputElement).checked)}> <label for="commander" title="Add the Serial Commander interface: lets you send commands (target, tuning, …) over the serial port.">Commander interface</label></span>
	<br>

	<span class="field-pair" title="Enable Serial monitoring with motor.monitor() — prints motor variables for the Arduino Serial Plotter."><input type="checkbox" id="monitoring" checked={s.monitoring} onchange={(e) => setMonitoring((e.target as HTMLInputElement).checked)}> <label for="monitoring" title="Enable Serial monitoring with motor.monitor() — prints motor variables for the Arduino Serial Plotter.">Monitoring</label></span>
</div>

{#if s.monitoring}
	<div class="settings">
		<div>
						<span class="field-pair" title="Bitmask of variables to monitor, e.g. _MON_TARGET | _MON_VEL | _MON_ANGLE. Also available: _MON_VOLT_Q, _MON_VOLT_D, _MON_CURR_Q, _MON_CURR_D."><label for="monitorvariables">Monitor variables (e.g. _MON_TARGET | _MON_VEL):</label> <input type="text" id="monitorvariables" bind:value={s.monitorVariables} style="width: 200px;"></span>
			<span class="field-pair" title="Print monitor output once every N calls of monitor(). Default 100."><label for="monitordownsample">Monitor downsample:</label> <input type="text" id="monitordownsample" bind:value={s.monitorDownsample}></span>
			<span class="field-pair" title="Number of decimal places printed. Default 4."><label for="monitordecimals">Monitor decimals:</label> <input type="text" id="monitordecimals" bind:value={s.monitorDecimals}></span>
						<span class="field-pair" title="Character between the values. Must be a C char literal including quotes, e.g. '\t' or ' ' (default is tab)."><label for="monitorseparator">Monitor separator (e.g. '\t' or ' '):</label> <input type="text" id="monitorseparator" bind:value={s.monitorSeparator}></span>
			<span class="field-pair" title="Character printed before the values. Must be a C char literal including quotes, e.g. '$' or '\0' (default is none)."><label for="monitorstartchar">Monitor start char (e.g. '\0' or '$'):</label> <input type="text" id="monitorstartchar" bind:value={s.monitorStartChar}></span>
			<span class="field-pair" title="Character printed after the values. Must be a C char literal including quotes, e.g. ';' or '\0' (default is none)."><label for="monitorendchar">Monitor end char (e.g. '\0' or ';'):</label> <input type="text" id="monitorendchar" bind:value={s.monitorEndChar}></span>
						<span class="field-pair" title="Disable SimpleFOC debug output after enabling monitoring (calls SimpleFOCDebug::enable(NULL); useMonitoring() enables it by default)."><input type="checkbox" id="disabledebug" checked={s.disableDebug} onchange={(e) => setDisableDebug((e.target as HTMLInputElement).checked)}> <label for="disabledebug" title="Disable SimpleFOC debug output after enabling monitoring (calls SimpleFOCDebug::enable(NULL); useMonitoring() enables it by default).">Disable debug output</label></span>
		</div>
	</div>
{/if}
