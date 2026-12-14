<script lang="ts">
	import { ArrowRight, ZoomIn, ZoomOut } from '@lucide/svelte';
	import { CC1101, COULEURS, SCHEMAS, WT32, decrire, type Extremite, type Fil, type Schema as Vue } from './montage';
	import Schema from './Schema.svelte';

	let { vue }: { vue: Vue } = $props();
	const schema = $derived(SCHEMAS[vue]);
	let selection = $state.raw<Fil>();
	let zoom = $state(false);

	function repere(e: Extremite) {
		if (e.cote === 'adaptateur') return `CH340G · ${e.broche}`;
		if (e.cote === 'cc1101') return `N° ${e.n} · ${CC1101[e.n - 1].nom}`;
		return `${WT32[e.rangee][e.i].nom} · ${e.rangee} ${e.i + 1}`;
	}
</script>

<div class="wiring">
	<figure class="dotted">
		<div class="tools">
			<strong>{schema.titre} · {schema.fils.length} fils</strong>
			<button type="button" class="square" aria-pressed={zoom} aria-label={zoom ? 'Réduire le schéma' : 'Agrandir le schéma'} onclick={() => zoom = !zoom}>
				{#if zoom}<ZoomOut size={18} />{:else}<ZoomIn size={18} />{/if}
			</button>
		</div>
		<div class="overflow-x-auto" class:zoom>
			<Schema fils={schema.fils} titre={schema.titre} {selection} />
		</div>
		<figcaption aria-live="polite">
			{#if selection}
				<strong>{decrire(selection.de)} → {decrire(selection.a)}</strong>
				{selection.note ?? (selection.de.cote === 'cc1101' ? CC1101[selection.de.n - 1].role : '')}
			{:else}
				{schema.instruction}
			{/if}
		</figcaption>
	</figure>
	<p>WT32 vue de dessous, prise RJ45 à droite. Compte depuis 1 à gauche de chaque rangée. <span class="print:hidden">Choisis un fil pour l’isoler, puis reclique pour tout afficher.</span></p>
	<div class="wires">
		{#each schema.fils as fil}
			<button type="button" aria-pressed={selection === fil} onclick={() => selection = selection === fil ? undefined : fil}>
				<span class="swatch" style:background={COULEURS[fil.couleur]}></span>
				<span class="color">{fil.couleur}</span>
				<b>{repere(fil.de)}</b><ArrowRight size={14} /><b>{repere(fil.a)}</b>
			</button>
		{/each}
	</div>
</div>

<style>
	.wiring { margin: 20px 0; font-size: 14px; color: var(--body); }
	figure { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; break-inside: avoid; }
	.tools { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px 0; color: var(--ink); }
	.overflow-x-auto :global(svg) { max-width: 910px; margin: auto; }
	.zoom :global(svg) { width: max(950px, 135%); max-width: none; }
	figcaption { background: var(--subtle); border-top: 1px solid var(--line); padding: 10px 16px; }
	figcaption strong { display: block; color: var(--ink); }
	p { margin: 15px 0 10px; color: var(--muted); font-size: 13px; }
	.wires { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 6px; }
	.wires button { display: grid; grid-template-columns: 13px 4em 1fr auto 1fr; align-items: center; gap: 7px; padding: 10px; font-size: 12px; border: 1px solid var(--line); border-radius: 8px; text-align: left; }
	b { color: var(--ink); font: 600 12px var(--font-mono); }
	b:last-child { text-align: right; }
	.wires button:hover, button[aria-pressed=true] { background: var(--tint); border-color: var(--accent); }
	.swatch { width: 13px; height: 13px; border: 1px solid #8888; border-radius: 50%; }
	@media (width < 430px) {
		.wires button { grid-template-columns: 13px 1fr auto 1fr; padding: 10px 7px; }
		.color { position: absolute; clip-path: inset(50%); }
		b { font-size: 11px; }
	}
	@media print {
		.zoom :global(svg) { width: 100%; }
		.wires button { break-inside: avoid; }
	}
</style>
