<script lang="ts">
	import { getState } from '$lib/stores/generator.svelte.ts';
	import { buildCode } from '$lib/codegen.js';
	import hljs from 'highlight.js/lib/core';
	import cpp from 'highlight.js/lib/languages/cpp';

	hljs.registerLanguage('cpp', cpp);

	const s = $derived(getState());
	const code = $derived(buildCode(s));

	let codeEl: HTMLDivElement;
	let codeInner: HTMLElement;
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout>;

	// Apply syntax highlighting whenever the code string changes
	$effect(() => {
		const text = code;
		if (codeInner) {
			const result = hljs.highlight(text, { language: 'cpp' });
			codeInner.innerHTML = result.value;
		}
	});

	function copyCode() {
		if (!codeEl) return;
		const text = codeEl.innerText || '';
		const done = () => {
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => copied = false, 2000);
		};
		navigator.clipboard.writeText(text).then(done).catch(() => {
			const range = document.createRange();
			range.selectNode(codeEl);
			const sel = window.getSelection();
			if (sel) {
				sel.removeAllRanges();
				sel.addRange(range);
				document.execCommand('copy');
				sel.removeAllRanges();
			}
			done();
		});
	}
</script>

<div id="code" bind:this={codeEl}>
	<pre><code bind:this={codeInner}></code></pre>
</div>

<button class="copy-btn" onclick={copyCode}>Copy code</button>
{#if copied}
	<span class="copy-toast">Copied!</span>
{/if}
