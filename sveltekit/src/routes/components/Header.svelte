<script lang="ts">
	import { browser } from '$app/environment';

	const siteUrl = 'https://stijnsprojects.github.io/simplefocgenerator';
	const v1Url = `${siteUrl}/v1/`;
	const downloadUrl = `${siteUrl}/SimpleFOCGenerator.exe`;

	let isDesktop = $state(false);
	$effect(() => {
		isDesktop = browser && '__TAURI_INTERNALS__' in window;
	});
</script>

<h1>
	<a href="https://github.com/stijnsprojects/simplefocgenerator" target="_blank" rel="noopener noreferrer">
		Simple<span class="foc">FOC</span>Generator
	</a>
	by
	<a href="https://www.youtube.com/c/StijnsProjects" target="_blank" rel="noopener noreferrer">
		Stijns Projects
		<img src="images/paperclip.svg" alt="link" style="height: 24px; vertical-align: middle; position: relative; top: -2px;">
	</a>
</h1>

<p style="margin: 0 0 10px 0;">
	Welcome! Generate ready-to-use Arduino code for your SimpleFOC motor setup by filling in the options below.
	Fields in (parentheses) are optional.
</p>

<div class="download">
	{#if !isDesktop}
		<p>
			<a href={downloadUrl} download>
				Download the Simple<span class="foc">FOC</span>Generator for offline use (Windows .exe).
				<img src="images/download.svg" alt="download" style="height: 16px; vertical-align: middle; position: relative; top: -2px;">
			</a>
		</p>
	{/if}
	<p>
		<a href={v1Url}>Looking for the previous version? Switch to Simple<span class="foc">FOC</span>Generator V1.</a>
	</p>
	<p class="mcp-note">
		<span class="mcp-badge">MCP</span>
		Using an AI coding assistant (Copilot, Claude, Cursor…)? SimpleFOCGenerator is also available as an
		<a href={`${siteUrl}/llms.txt`} target="_blank" rel="noopener noreferrer">MCP server</a> so your assistant can generate the code for you.
	</p>
</div>

<style>
	.mcp-note {
		margin: 12px 0 0 0;
		padding: 8px 12px;
		border: 1px solid var(--foc);
		border-radius: 8px;
		background: var(--card-bg);
		max-width: 900px;
		font-size: 14px;
	}

	.mcp-badge {
		display: inline-block;
		margin-right: 6px;
		padding: 1px 6px;
		border-radius: 4px;
		background: var(--foc);
		color: #fff;
		font-size: 12px;
		font-weight: bold;
		letter-spacing: 0.5px;
		vertical-align: middle;
	}

	.mcp-note a {
		color: var(--foc);
		font-weight: bold;
		text-decoration: underline;
	}
</style>
