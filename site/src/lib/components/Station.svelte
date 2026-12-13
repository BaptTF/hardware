<script lang="ts">
	import { onMount } from 'svelte';
	import { version } from '$app/environment';
	import { page } from '$app/state';
	import { Download, Minus, Plus, RotateCcw, Tags } from '@lucide/svelte';
	import { station } from '$lib/data/station';
	import type { loadMontage, Marker } from '$lib/montage';

	const active = $derived(station.find(item => `#${item.id}` === page.url.hash) ?? station[0]);
	const poster = $derived(`/bassin/${active.id}.webp`);
	let canvas: HTMLCanvasElement;
	let model = $state.raw<Awaited<ReturnType<typeof loadMontage>>>();
	const viewer = $derived(model?.hasAssembly(active) ? model : undefined);
	let markers = $state.raw<Marker[]>();
	const ready = $derived(!!viewer && markers !== undefined);
	let failed = $state(false);
	let labels = $state(false);

	onMount(() => {
		const controller = new AbortController();
		const { signal } = controller;
		function fallback() {
			if (signal.aborted) return;
			failed = true;
			model = undefined;
			controller.abort();
		}
		canvas.addEventListener('webglcontextlost', fallback, { signal });
		import('$lib/montage')
			.then(({ loadMontage }) => signal.aborted ? undefined : loadMontage(canvas, points => markers = points, signal, true, `/bassin/station.glb?v=${version}`))
			.then(scene => { if (!signal.aborted) model = scene; })
			.catch(fallback);
		return () => controller.abort();
	});

	$effect(() => viewer?.showAssembly(active));
</script>

<section class="sheet panel">
	<span class="label-mono">NB-A · {['ouvert', 'ferme', 'eclate', 'pose'].includes(active.id) ? 'C · Sans panneau' : 'A2 · Solaire'} · Conception à tester</span>
	<h2 class="title mt-1">Du bassin au récepteur</h2>
	<div class="station">
		<nav aria-label="Vues de la station">
			{#each station as item, i}
				<a href="#{item.id}" aria-current={active === item ? 'page' : undefined}>
					<span class="label-mono">0{i + 1}</span>{item.title}
				</a>
			{/each}
		</nav>
		<div class="viewport">
			<div class="stage dotted">
				<img class:hidden={ready} src={poster} width="1950" height="1300" alt={active.title} />
				<canvas bind:this={canvas} class:ready aria-label="Vue interactive · {active.title}"></canvas>
				{#if ready && labels && markers}
					{#each markers as point}
						<span class="tag" style:left="{point.x}%" style:top="{point.y}%">{point.id}</span>
					{/each}
				{/if}
			</div>
			{#if viewer}
				<div class="tools">
					<button type="button" title="Recentrer" onclick={() => viewer?.view('perspective')}><RotateCcw size={16} /></button>
					<button type="button" onclick={() => viewer?.view('top')}>Dessus</button>
					<button type="button" onclick={() => viewer?.view('bottom')}>Dessous</button>
					<button type="button" title="Repères" aria-pressed={labels} onclick={() => labels = !labels}><Tags size={17} /></button>
					<button type="button" title="Zoom arrière" onclick={() => viewer?.zoom(0.8)}><Minus size={16} /></button>
					<button type="button" title="Zoom avant" onclick={() => viewer?.zoom(1.25)}><Plus size={16} /></button>
				</div>
			{:else}
				<p role="status">{failed || model ? '3D indisponible. Les illustrations restent accessibles.' : 'Chargement de la vue 3D…'}</p>
			{/if}
		</div>
	</div>
	<div class="flex flex-wrap items-center justify-between gap-3 mt-4">
		<h3>{active.title}</h3>
		<a class="button" href={poster} download><Download size={15} />Image HD</a>
	</div>
	<p class="mt-2">{active.detail}</p>
	<p class="meta mt-3">La platine est issue du modèle OpenSCAD. Les dimensions de la Heltec viennent du dessin fabricant. Pack, câbles, sonde, coffrets et potence sont indicatifs : relève les cotes sur les pièces reçues.</p>
	<div class="flex flex-wrap gap-4 mt-5">
		<a href="#fabrication" class="button primary">Câbler et fabriquer</a>
		<a href="#firmware" class="button">Programmer les cartes</a>
		<a href="#comparatifs" class="button">Simuler l’hiver</a>
	</div>
</section>

<style>
	.station { display: grid; grid-template-columns: 225px minmax(0,1fr); gap: 18px; margin-top: 20px; }
	nav { display: grid; gap: 7px; align-content: start; }
	nav a, button { border-radius: 10px; font-size: 14px; font-weight: 740; display: flex; align-items: center; gap: 12px; color: var(--ink); }
	nav a { border: 1px solid var(--line); padding: 13px; }
	nav a:hover, button:hover, [aria-pressed=true], [aria-current] { color: var(--accent-text); background: var(--tint); border-color: var(--accent); }
	.label-mono { color: var(--accent-text); }
	.viewport { border: 1px solid var(--line); border-radius: 13px; overflow: hidden; }
	.stage { position: relative; width: 100%; aspect-ratio: 1.65; overflow: hidden; }
	canvas, img { position: absolute; inset: 0; height: 100%; width: 100%; object-fit: contain; }
	canvas:not(.ready) { visibility: hidden; }
	.tag { position: absolute; pointer-events: none; transform: translate(-50%,-50%); white-space: nowrap; background: var(--surface); padding: 2px 6px; font: 650 12px var(--font-mono); border: 1px solid var(--line); border-radius: 5px; }
	.tools, [role=status] { border-top: 1px solid var(--line); padding: 6px; display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; font-size: 13px; }
	button { min-height: 35px; padding-inline: 10px; font-size: 13px; }
	@media (width < 850px) {
		.station { display: flex; flex-direction: column; gap: 10px; }
		nav { grid-template-columns: 1fr 1fr; gap: 4px; }
		nav a { font-size: 12px; gap: 5px; padding: 7px; line-height: 1.3; }
		.stage { aspect-ratio: 1.15; }
		.tag { font-size: 10px; }
		button { padding-inline: 5px; font-size: 12px; }
	}
	@media (width < 440px) { nav span { display: none; } }
	@media print { nav, .tools, .station canvas { display: none; } .stage img { display: block; } .station { display: block; } }
</style>
