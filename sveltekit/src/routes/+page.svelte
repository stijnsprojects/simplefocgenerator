<script lang="ts">
	import { base } from '$app/paths';
	import { getState, hasSensor, motorSelected } from '$lib/stores/generator.svelte.ts';
	import Header from './components/Header.svelte';
	import MotorSection from './components/MotorSection.svelte';
	import DriverSection from './components/DriverSection.svelte';
	import SensorSection from './components/SensorSection.svelte';
	import CurrentSenseSection from './components/CurrentSenseSection.svelte';
	import MotionControllerSection from './components/MotionControllerSection.svelte';
	import TorqueControllerSection from './components/TorqueControllerSection.svelte';
	import FocModulationSection from './components/FocModulationSection.svelte';
	import ExtrasSection from './components/ExtrasSection.svelte';
	import CodeOutput from './components/CodeOutput.svelte';
	import FeedbackForm from './components/FeedbackForm.svelte';
	import ThemeToggle from './components/ThemeToggle.svelte';
	import ImportExport from './components/ImportExport.svelte';

	const s = $derived(getState());
	const showFocModulation = $derived(motorSelected() && hasSensor());
</script>

<Header />

<ThemeToggle />

<ImportExport />

<div class="section-card"><MotorSection /></div>

<div class="section-card"><DriverSection /></div>

<div class="section-card"><SensorSection /></div>

<div class="section-card"><CurrentSenseSection /></div>

<div class="section-card"><MotionControllerSection /></div>

<div class="section-card"><TorqueControllerSection /></div>

<div class="section-card"><FocModulationSection /></div>

<div class="section-card"><ExtrasSection /></div>

<div class="section-card">
	<h2 class="section-title">Code</h2>
	<CodeOutput />
</div>

<div class="section-card"><FeedbackForm /></div>

<div style="margin-top: 10px;">
	<a href="https://www.paypal.com/donate/?hosted_button_id=KAXFV8A59BAWE" target="_blank" rel="noopener noreferrer">
		<img src="images/paypal.png" alt="paypal" class="donate-btn-img" style="height: 36px; border: 12px solid #fec453; border-radius: 8px; background-color: #fec453; margin-top: 10px; margin-right: 10px;">
	</a>
</div>

<p style="margin: 16px 0 0 0; font-size: 13px; color: var(--text-muted);">
	<a href="{base}/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener noreferrer">Third-party notices and licenses</a>
	·
	<a href="{base}/THIRD-PARTY-NOTICES-RUST.txt" target="_blank" rel="noopener noreferrer">Offline app (Rust/Tauri) notices</a>
</p>

<p style="margin: 6px 0 0 0; font-size: 13px; color: var(--text-muted);">
	Using an AI assistant? SimpleFOCGenerator is also available as an <a href="{base}/llms.txt" target="_blank" rel="noopener noreferrer">MCP server</a>.
</p>
