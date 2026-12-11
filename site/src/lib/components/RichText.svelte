<script lang="ts">
	interface Props {
		text: string;
	}

	let { text }: Props = $props();

	type Token = { kind: 'text' | 'code' | 'bold'; value: string };

	const tokens = $derived.by(() => {
		const out: Token[] = [];
		const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
		let last = 0;
		for (const m of text.matchAll(re)) {
			if (m.index > last) out.push({ kind: 'text', value: text.slice(last, m.index) });
			if (m[1] !== undefined) out.push({ kind: 'code', value: m[1] });
			else out.push({ kind: 'bold', value: m[2] });
			last = m.index + m[0].length;
		}
		if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
		return out;
	});
</script>

{#each tokens as t, i (i)}{#if t.kind === 'code'}<code
			class="rounded bg-stone-200/70 px-1 py-px font-mono text-[0.95em] text-stone-800 dark:bg-slate-800 dark:text-slate-200"
			>{t.value}</code
		>{:else if t.kind === 'bold'}<strong class="font-semibold text-stone-900 dark:text-white">{t.value}</strong
		>{:else}{t.value}{/if}{/each}
