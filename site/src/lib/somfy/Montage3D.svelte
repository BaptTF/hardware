<script lang="ts">
	import { onMount } from 'svelte';
	import { Minus, Plus, RotateCcw, Tags } from '@lucide/svelte';
	import type { Marker, loadMontage } from '$lib/montage';
	import type { Fil, Schema } from './montage';
	import { assembly } from './implantation';

	let { vue, selection, fallback }: { vue: Schema; selection?: Fil; fallback: () => void } = $props();
	let canvas: HTMLCanvasElement;
	let viewer = $state.raw<Awaited<ReturnType<typeof loadMontage>>>();
	let markers = $state.raw<Marker[]>();
	let labels = $state(false);
	let previous: Schema | undefined;

	onMount(() => {
		const controller = new AbortController();
		const { signal } = controller;
		function fail() {
			if (signal.aborted) return;
			controller.abort();
			fallback();
		}
		canvas.addEventListener('webglcontextlost', fail, { signal });
		Promise.all([import('$lib/montage'), import('./modele')])
			.then(([{ loadMontage }, { modele }]) => signal.aborted ? undefined :
				loadMontage(canvas, points => markers = points, signal, true, modele))
			.then(scene => { if (!signal.aborted) viewer = scene; })
			.catch(fail);
		return () => controller.abort();
	});

	$effect(() => {
		if (!viewer) return;
		viewer.showAssembly(assembly(vue, selection), previous === vue);
		previous = vue;
	});
</script>

<div class="print:hidden">
	<div class="stage">
		<canvas bind:this={canvas} aria-label="Montage 3D interactif · {vue}"></canvas>
		{#if !markers}
			<span class="loading" role="status">Chargement du montage 3D…</span>
		{:else if labels || selection}
			{#each markers as marker, i}
				<span class="tag" class:below={selection && i === 0} style:left="{marker.x}%" style:top="{marker.y}%">{marker.id}</span>
			{/each}
		{/if}
	</div>
	<div class="controls">
		<button type="button" aria-label="Recentrer" title="Recentrer" onclick={() => viewer?.view('perspective')}><RotateCcw size={17} /></button>
		<button type="button" onclick={() => viewer?.view('top')}>Dessus</button>
		<button type="button" onclick={() => viewer?.view('bottom')}>Dessous</button>
		<button type="button" aria-label="Repères" title="Repères" disabled={!!selection} aria-pressed={labels || !!selection} onclick={() => labels = !labels}><Tags size={17} /></button>
		<button type="button" aria-label="Zoom arrière" title="Zoom arrière" onclick={() => viewer?.zoom(.8)}><Minus size={17} /></button>
		<button type="button" aria-label="Zoom avant" title="Zoom avant" onclick={() => viewer?.zoom(1.25)}><Plus size={17} /></button>
	</div>
	<p>Glisse pour tourner · Molette ou pincement pour zoomer</p>
</div>

<style>
	.stage { position: relative; height: clamp(235px, 42vw, 510px); overflow: hidden; }
	canvas { width: 100%; height: 100%; cursor: grab; touch-action: none; }
	canvas:active { cursor: grabbing; }
	.loading { position: absolute; inset: 0; display: grid; place-items: center; }
	.tag { position: absolute; transform: translate(-50%, calc(-100% - 15px)); pointer-events: none; color: var(--ink); background: var(--surface); border: 1px solid var(--accent); border-radius: 6px; padding: 3px 7px; white-space: nowrap; font: 650 12px var(--font-mono); }
	.tag::after { content: ''; position: absolute; left: 50%; top: 100%; height: 15px; border-left: 1px solid var(--accent); }
	.below { transform: translate(-50%, 15px); }
	.below::after { top: auto; bottom: 100%; }
	.controls { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; }
	button { display: grid; place-items: center; padding: 7px 10px; min-height: 37px; font-size: 13px; font-weight: 700; border-radius: 8px; background: var(--surface); border: 1px solid var(--line); }
	button:hover, button[aria-pressed=true] { color: var(--accent-text); background: var(--tint); border-color: var(--accent); }
	p { font-size: 12px; color: var(--muted); text-align: center; margin: 9px 14px 13px; }
	@media (width < 500px) {
		button { padding-inline: 6px; font-size: 12px; }
		.tag { font-size: 10px; }
	}
</style>
