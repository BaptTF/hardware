<script lang="ts">
	import { onMount } from 'svelte';
	import { version } from '$app/environment';
	import { page } from '$app/state';
	import { Download, Minus, Plus, RotateCcw, Tags } from '@lucide/svelte';
	import { station, stationImage } from '$lib/data/station';
	import type { loadMontage, Marker } from '$lib/montage';
	import PondSeal from './PondSeal.svelte';

	const hash = $derived(page.url.hash.slice(1));
	const active = $derived(station.find(item => item.id === hash || `${item.id}-ivoire` === hash) ?? station[0]);
	const ivory = $derived(hash.endsWith('-ivoire'));
	const assembly = $derived(ivory && active.ivory ? { ...active, groups: active.ivory } : active);
	const poster = $derived(stationImage(active.id + (ivory ? '-ivoire' : '')));
	const backup = $derived(['ouvert', 'pose'].includes(active.id));
	let canvas: HTMLCanvasElement;
	let model = $state.raw<Awaited<ReturnType<typeof loadMontage>>>();
	const viewer = $derived(model?.hasAssembly(assembly) ? model : undefined);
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

	$effect(() => viewer?.showAssembly(assembly));
</script>

<section class="sheet panel">
	<div class="heading">
		<div>
			<span class="label-mono">NB-A · {backup ? 'C · Sans panneau' : 'A2 · Solaire'} · Conception à tester</span>
			<h2 class="title mt-1">{active.title}</h2>
		</div>
		{#if active.ivory}
			<nav class="cases" aria-label="Comparer les coffrets">
				<a href="#{active.id}" aria-current={!ivory ? 'true' : undefined}>
					<i></i><div>AliExpress<small>150 × 110 × 70 mm</small></div>
				</a>
				<a href="#{active.id}-ivoire" aria-current={ivory ? 'true' : undefined}>
					<i class="ivory"></i><div>Addison<small>180 × 125 × 66 mm</small></div>
				</a>
			</nav>
		{/if}
	</div>
	<div class="station">
		<div class="viewport">
			<div class="stage dotted">
				<img class:hidden={ready} src={poster} width="1950" height="1300" alt="{active.title}{active.ivory ? ivory ? ' · Addison ivoire' : ' · AliExpress noir' : ''}" />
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
					<a href={poster} download title="Télécharger l’image HD"><Download size={16} />HD</a>
				</div>
			{:else}
				<p role="status">{failed || model ? 'Vue fixe · 3D indisponible' : 'Chargement de la vue 3D…'} <a class="text-link" href={poster} download>Image HD</a></p>
			{/if}
		</div>
		<aside>
			<p>{active.detail}</p>
			<nav aria-label="Vues de la station">
				{#each station as item, i}
					{@const id = item.id + (ivory && item.ivory ? '-ivoire' : '')}
					<a href="#{id}" class:thumb={i < 6} aria-current={active === item ? 'page' : undefined}>
						{#if i < 6}<img src={stationImage(id)} width="78" height="52" alt="" />{/if}
						{item.title}
					</a>
				{/each}
			</nav>
		</aside>
	</div>
	{#if active.id === 'antenne'}
		<PondSeal />
	{:else if active.ivory}
		<p class="meta mt-4">{ivory ? 'PUREVOLT 11-34 · 170 × 114 × 57 mm utiles annoncés. Vérifie les nervures, les coins et les entraxes des plots.' : 'Coffret noir du panier · Seules les dimensions extérieures sont connues. Vérifie le fond utile et les plots.'} <a class="text-link" href="#achats">Comparer les prix à Montréal</a></p>
	{/if}
	<p class="meta mt-3">Circuit issu de KiCad, platine issue d’OpenSCAD. Coffrets, fixations, câbles raccourcis et implantation sur site sont indicatifs. Ne perce pas à partir de ces images.</p>
	<div class="flex flex-wrap gap-4 mt-5">
		<a href="#fabrication" class="button primary">Câbler et fabriquer</a>
		<a href="#firmware" class="button">Programmer les cartes</a>
		<a href="#comparatifs" class="button">Simuler l’hiver</a>
	</div>
</section>

<style>
	.heading { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
	.station { display: grid; grid-template-columns: minmax(0,1fr) minmax(320px, 34%); gap: 24px; margin-top: 20px; }
	aside p { font-size: 15px; margin-bottom: 16px; }
	nav { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
	nav a, button, .tools a { border-radius: 10px; font-size: 13px; font-weight: 740; display: flex; align-items: center; justify-content: center; gap: 6px; color: var(--ink); }
	nav a { border: 1px solid var(--line); padding: 9px 5px; text-align: center; line-height: 1.3; }
	.thumb { flex-direction: column; gap: 3px; }
	.cases a { text-align: left; padding: 9px 14px; gap: 10px; }
	small { display: block; font: 500 12px/1.7 var(--font-mono); }
	i { width: 15px; height: 15px; border: 1px solid #979690; border-radius: 5px; background: #30343b; }
	.ivory { background: #efeee3; }
	nav a:hover, button:hover, .tools a:hover, [aria-pressed=true], [aria-current] { color: var(--accent-text); background: var(--tint); border-color: var(--accent); }
	.label-mono { color: var(--accent-text); }
	.viewport { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 13px; overflow: hidden; }
	.stage { position: relative; flex: 1 0 auto; width: 100%; aspect-ratio: 1.5; overflow: hidden; }
	canvas, .stage img { position: absolute; inset: 0; height: 100%; width: 100%; object-fit: contain; }
	canvas:not(.ready) { visibility: hidden; }
	.tag { position: absolute; pointer-events: none; transform: translate(-50%,-50%); white-space: nowrap; background: var(--surface); padding: 2px 6px; font: 650 12px var(--font-mono); border: 1px solid var(--line); border-radius: 5px; }
	.tools, [role=status] { border-top: 1px solid var(--line); padding: 6px; display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; font-size: 13px; }
	button, .tools a { min-height: 35px; padding-inline: 9px; }
	@media (width < 950px) {
		.station { display: flex; flex-direction: column; gap: 10px; }
		aside nav { grid-template-columns: repeat(3, minmax(0,1fr)); gap: 5px; }
		nav a { font-size: 12px; padding: 6px 3px; }
	}
	@media (width < 600px) {
		.cases { width: 100%; }
		.cases a { padding: 7px 2px; gap: 4px; }
		small { font-size: 10px; }
		.stage { aspect-ratio: 1.15; }
		.tag { font-size: 10px; }
		.tools { gap: 0; }
		button, .tools a { padding-inline: 5px; font-size: 12px; }
	}
	@media print { nav, .tools, .station canvas, [role=status] { display: none; } .stage img { display: block; } .station { display: block; } .stage { max-height: 110mm; } }
</style>
