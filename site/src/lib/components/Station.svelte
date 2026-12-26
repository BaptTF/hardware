<script lang="ts">
	import { decimal, language, t } from '$lib/stores/language.svelte';
	import { onMount } from 'svelte';
	import { version } from '$app/environment';
	import { page } from '$app/state';
	import { Box, Download, Minus, Plus, RotateCcw, ScanLine, Tags } from '@lucide/svelte';
	import { drained, loop, overflow } from '$lib/data/level';
	import { outdoors, scanned, station as stationByLanguage } from '$lib/data/station';
	import { stationFile, stationImage } from '$lib/data/stationImage';
	import type { loadMontage, Marker } from '$lib/montage';
	import PondSeal from './PondSeal.svelte';

	let { version: probe, start }: { version: 'A' | 'B'; start: string } = $props();

	const station = $derived(stationByLanguage[language.current]);

	const hash = $derived(page.url.hash.slice(1));
	const find = (id: string) => stationByLanguage.fr.findIndex(item => item.id === id || (item.ivory && `${item.id}-ivoire` === id));
	const index = $derived(find(hash) < 0 ? find(start) : find(hash));
	const active = $derived(station[index]);
	const board = $derived(active.version ?? probe);
	const views = $derived(station.filter(item => !item.version || item.version === probe || item === active));
	// Only a change of view or case should reset the camera, not translated labels.
	const geometry = $derived(stationByLanguage.fr[index]);
	const ivory = $derived(hash.endsWith('-ivoire'));
	const outdoor = $derived(outdoors(geometry));
	let real = $state(true);
	let scan = $state<'idle' | 'loading' | 'ready' | 'failed'>('idle');
	const textured = $derived(outdoor && real && scan !== 'failed');
	const assembly = $derived(textured ? scanned(geometry) : ivory && geometry.ivory ? { ...geometry, groups: geometry.ivory } : geometry);
	const image = (item: typeof active) => stationImage(item.id + (outdoors(item) && real ? '-scan' : ivory && item.ivory ? '-ivoire' : ''));
	const poster = $derived(image(active));
	let water = $state(overflow);
	const flooded = $derived(geometry.groups.includes('summer'));
	const reading = $derived(loop(water));
	const option = $derived({
		bassin: t('Photos et scan 3D · ±2 %', 'Photos and 3D scan · ±2%'),
		pose: t('Implantation proposée · À essayer', 'Proposed position · Awaiting tests'),
		ouvert: t('Sans panneau · Conception à tester', 'No panel · Design awaiting tests')
	}[active.id] ?? (board === 'B'
		? t('Sonde immergée · Conception à tester', 'Submerged probe · Design awaiting tests')
		: t('Solaire · Conception à tester', 'Solar · Design awaiting tests')));
	let canvas: HTMLCanvasElement;
	let model = $state.raw<Awaited<ReturnType<typeof loadMontage>>>();
	const viewer = $derived((!textured || scan === 'ready') && model?.hasAssembly(assembly) ? model : undefined);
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

	$effect(() => {
		if (!model || !textured || scan !== 'idle') return;
		scan = 'loading';
		const small = matchMedia('(width < 700px)').matches;
		Promise.all([
			model.attach(stationFile(small ? 'scan-2k.glb' : 'scan.glb')),
			model.attach(stationFile('plants.glb'), small ? 0.5 : 1)
		]).then(() => scan = 'ready', () => scan = 'failed');
	});
	$effect(() => viewer?.showAssembly(assembly));
	$effect(() => {
		if (flooded) viewer?.setWater((overflow - water) / 2);
	});
</script>

<section class="sheet panel">
	<div class="heading">
		<div>
			<span class="label-mono">NB-{board} · {option}</span>
			<h2 class="title mt-1">{active.title}</h2>
		</div>
		{#if active.ivory}
			<nav class="cases" aria-label={t('Comparer les coffrets', 'Compare enclosures')}>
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
				<img class:hidden={ready} src={poster} width="1950" height="1300" alt="{active.title}{active.ivory ? ivory ? t(' · Addison ivoire', ' · Ivory Addison') : t(' · AliExpress noir', ' · Black AliExpress') : ''}" />
				<canvas bind:this={canvas} class:ready aria-label="{t('Vue interactive ·', 'Interactive view ·')} {active.title}"></canvas>
				{#if ready && labels && markers}
					{#each markers as point, i}
						{@const [label = '', , , height = 0] = assembly.labels[i] ?? []}
						{#if !flooded || water === overflow || height !== 53}
							<span class="tag" style:left="{point.x}%" style:top="{point.y}%">{active.labels[i]?.[0] ?? label}</span>
						{/if}
					{/each}
				{/if}
			</div>
			{#if outdoor}
				<div class="switch" role="group" aria-label={t('Rendu du bassin', 'Pond rendering')}>
					<button type="button" aria-pressed={textured} disabled={scan === 'failed'} onclick={() => real = true}><ScanLine size={15} />{t('Photos et scan', 'Photos and scan')}</button>
					<button type="button" aria-pressed={!textured} onclick={() => real = false}><Box size={15} />{t('Maquette', 'Model')}</button>
				</div>
			{/if}
			{#if viewer}
				{#if flooded}
					<label class="water">
						<span>{t('Niveau d’eau', 'Water level')} <b>{water} cm</b></span>
						<input type="range" min={drained} max={overflow} bind:value={water} />
						<span aria-live="polite">{t('Sonde', 'Probe')} <b>{decimal(reading.current, 2)} mA</b> · {reading.dry ? t('Eau sous la sonde', 'Water below probe') : t(`${reading.above} cm d’eau au-dessus`, `${reading.above} cm of water above`)}</span>
					</label>
				{/if}
				<div class="tools">
					<button type="button" title={t('Recentrer', 'Reset view')} onclick={() => viewer?.view('perspective')}><RotateCcw size={16} /></button>
					<button type="button" onclick={() => viewer?.view('top')}>{t('Dessus', 'Top')}</button>
					{#if outdoor}
						<button type="button" onclick={() => viewer?.view('inside')}>{t('Dedans', 'Inside')}</button>
					{:else}
						<button type="button" onclick={() => viewer?.view('bottom')}>{t('Dessous', 'Bottom')}</button>
					{/if}
					<button type="button" title={t('Repères', 'Labels')} aria-pressed={labels} onclick={() => labels = !labels}><Tags size={17} /></button>
					<button type="button" title={t('Zoom arrière', 'Zoom out')} onclick={() => viewer?.zoom(0.8)}><Minus size={16} /></button>
					<button type="button" title={t('Zoom avant', 'Zoom in')} onclick={() => viewer?.zoom(1.25)}><Plus size={16} /></button>
					<a href={poster} download title={t('Télécharger l’image HD', 'Download HD image')}><Download size={16} />HD</a>
				</div>
			{:else}
				<p role="status">{failed || model && scan !== 'loading' ? t('Vue fixe · 3D indisponible', 'Still image · 3D unavailable') : t('Chargement de la vue 3D…', 'Loading 3D view…')} <a class="text-link" href={poster} download>{t('Image HD', 'HD image')}</a></p>
			{/if}
		</div>
		<aside>
			<p>{active.detail}</p>
			<nav aria-label={t('Vues de la station', 'Station views')}>
				{#each views as item, i}
					<a href="#{item.id}{ivory && item.ivory ? '-ivoire' : ''}" class:thumb={i < 6} aria-current={active === item ? 'page' : undefined}>
						{#if i < 6}<img src={image(item)} width="78" height="52" alt="" />{/if}
						{item.title}
					</a>
				{/each}
			</nav>
		</aside>
	</div>
	{#if active.id === 'antenne'}
		<PondSeal />
	{:else if active.ivory}
		<p class="meta mt-4">{ivory ? t('PUREVOLT 11-34 · 170 × 114 × 57 mm utiles annoncés. Vérifie les nervures, les coins et les entraxes des plots.', 'PUREVOLT 11-34 · Listed usable space: 170 × 114 × 57 mm. Check ribs, corners and mounting post spacing.') : t('Coffret noir du panier · Seules les dimensions extérieures sont connues. Vérifie le fond utile et les plots.', 'Black enclosure in the cart · Only external dimensions are known. Check the usable base area and posts.')} <a class="text-link" href="#achats">{t('Comparer les prix à Montréal', 'Compare Montréal prices')}</a></p>
	{/if}
	<p class="meta mt-3">{t('Circuit issu de KiCad, platine issue d’OpenSCAD, bassin relevé sur photos, calé sur le LiDAR HD de l’IGN et contrôlé par un scan 3D. Le béton et le fond viennent des photos, le sol vient du scan. Dehors, le béton caché par l’herbe est complété avec celui d’à côté. Tuyaux, clôture et chêne sont modélisés à leur place mesurée. L’herbe est modélisée d’après les photos, les genêts en plus bas. Coffrets, fixations, câbles raccourcis et implantation de la station sont indicatifs. Ne perce pas à partir de ces images.', 'PCB from KiCad, mounting plate from OpenSCAD, pond measured from photos, scaled against IGN LiDAR HD data and checked with a 3D scan. Concrete and bottom come from the photos, the ground from the scan. Outside, concrete hidden by grass is filled in from nearby areas. Pipes, fence and oak are modelled at their measured position. Grass is modelled from the photos, and broom is kept lower. Enclosures, fasteners, shortened cables and the station’s position are illustrative. Do not use these images as drilling templates.')}</p>
	<div class="flex flex-wrap gap-4 mt-5">
		<a href="#fabrication" class="button primary">{t('Câbler et fabriquer', 'Wiring and fabrication')}</a>
		<a href="#firmware" class="button">{t('Programmer les cartes', 'Program the boards')}</a>
		<a href="#comparatifs" class="button">{t('Calculer l’autonomie', 'Calculate runtime')}</a>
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
	.switch { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; border-top: 1px solid var(--line); padding: 6px; }
	.water { display: grid; gap: 4px; border-top: 1px solid var(--line); padding: 10px 14px; font-size: 13px; }
	.water span:first-child { display: flex; justify-content: space-between; }
	.water input { width: 100%; height: 22px; accent-color: var(--accent); }
	.water b { font: 700 14px var(--font-mono); color: var(--accent-text); }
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
