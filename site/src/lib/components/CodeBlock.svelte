<script lang="ts">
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

<div class="overflow-hidden rounded-xl border border-stone-200 bg-slate-950 text-slate-100 dark:border-slate-800">
	{#if filename}
		<div class="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs">
			<span class="truncate font-mono text-slate-300">{filename}</span>
			<div class="flex shrink-0 items-center gap-1.5">
				<button
					type="button"
					onclick={copyCode}
					class="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700"
				>
					{copied ? 'Copié ✓' : 'Copier'}
				</button>
				{#if downloadName}
					<button
						type="button"
						onclick={downloadFile}
						class="rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-300 transition hover:bg-sky-500/25"
					>
						Télécharger
					</button>
				{/if}
			</div>
		</div>
	{:else}
		<div class="flex justify-end border-b border-slate-800/70 bg-slate-900/60 px-3 py-1.5">
			<button
				type="button"
				onclick={copyCode}
				class="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700"
			>
				{copied ? 'Copié ✓' : 'Copier'}
			</button>
		</div>
	{/if}
	<pre class="overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200 {maxHeight}"><code>{code}</code></pre>
</div>
