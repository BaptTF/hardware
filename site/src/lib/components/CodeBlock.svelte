<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { Check, Copy, Download } from '@lucide/svelte';

	interface Props {
		code: string;
		filename?: string;
		downloadName?: string;
		maxHeight?: string;
	}

	let { code, filename, downloadName, maxHeight = 'max-h-[34rem]' }: Props = $props();
	let copied = $state(false);

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {}
	}

	function downloadFile() {
		const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = downloadName ?? filename ?? 'file.txt';
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="block-code">
	<div class="bar">
		{#if filename}<span>{filename}</span>{/if}
		<div class="actions">
			<button type="button" class="button" onclick={copyCode} aria-live="polite">
				{#if copied}<Check size={15} />{t('Copié', 'Copied')}{:else}<Copy size={15} />{t('Copier', 'Copy')}{/if}
			</button>
			{#if downloadName}
				<button type="button" class="button download" onclick={downloadFile}><Download size={15} />{t('Télécharger', 'Download')}</button>
			{/if}
		</div>
	</div>
	<pre class="overflow-auto p-4 font-mono text-[13px] leading-relaxed {maxHeight}"><code>{code}</code></pre>
</div>

<style>
	.block-code { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; color: var(--ink); background: var(--subtle); }
	.bar, .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
	.bar { justify-content: flex-end; padding: 9px 12px; border-bottom: 1px solid var(--line); background: var(--surface); }
	span { margin-right: auto; font: 600 13px var(--font-mono); overflow-wrap: anywhere; }
	button { padding: 6px 10px; min-height: 32px; font-size: 12px; gap: 6px; }
	.download { background: var(--tint); color: var(--accent-text); border-color: transparent; }
	@media print { .actions { display: none; } }
</style>
