<script lang="ts">
	import { getTheme, toggleTheme } from '$lib/stores/theme.svelte.ts';

	const dark = $derived(getTheme());
</script>

<button
	class="theme-slider"
	onclick={toggleTheme}
	title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
	aria-label="Toggle theme"
>
	<span class="slider-track">
		<span class="slider-knob">
			{#if dark}
				<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="12" cy="12" r="5"/>
					<line x1="12" y1="1" x2="12" y2="3"/>
					<line x1="12" y1="21" x2="12" y2="23"/>
					<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
					<line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
					<line x1="1" y1="12" x2="3" y2="12"/>
					<line x1="21" y1="12" x2="23" y2="12"/>
					<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
					<line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
				</svg>
			{:else}
				<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
				</svg>
			{/if}
		</span>
	</span>
</button>

<style>
	.theme-slider {
		position: fixed;
		top: 16px;
		right: 20px;
		z-index: 100;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
	}

	.slider-track {
		position: relative;
		display: block;
		width: 56px;
		height: 28px;
		border-radius: 14px;
		background: #d1d5db;
		transition: background 0.3s;
	}

	:global(.dark) .slider-track {
		background: #444;
	}

	.slider-knob {
		position: absolute;
		top: 3px;
		left: 3px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 3px rgba(0,0,0,0.2);
		transition: left 0.3s;
	}

	:global(.dark) .slider-knob {
		left: calc(100% - 25px);
		background: #555;
	}

	.icon {
		width: 14px;
		height: 14px;
		color: #f59e0b;
	}

	:global(.dark) .icon {
		color: #a78bfa;
	}
</style>
