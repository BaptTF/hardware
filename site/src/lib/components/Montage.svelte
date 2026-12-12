<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, ArrowRight, ChevronRight, Download, Eye, EyeOff, Minus, Plus, RotateCcw, Tags } from '@lucide/svelte';
	import { connections, finishes, parts, sensors, type Finish, type Part } from '$lib/data/guide';
	import type { loadMontage, Marker } from '$lib/montage';

	let { selected, finish, visible = $bindable() }: { selected?: Part; finish?: Finish; visible: string[] } = $props();
	let canvas: HTMLCanvasElement;
	let stage: HTMLDivElement;
	let viewer = $state.raw<Awaited<ReturnType<typeof loadMontage>>>();
	let failed = $state(false);
	let labels = $state<boolean>();
	let withPms = $state(true);
	const showLabels = $derived(labels ?? !finish);
	const boardOnly = $derived(finish?.id === 'pcb' || finish?.id === 'equipe');
	let markers = $state.raw<Marker[]>([]);
	let focus = $state('');
	const pins = $derived(selected ? connections(selected.id) : []);
	const active = $derived(pins.find(pin => pin.id === focus));
	const caption = $derived(finish ? `${finish.title} : ${finish.detail}` : 'Montage complet : ESP32, plaque d’essai, BH1750, BME280, SCD41, INMP441, LD2410C et PMS5003 optionnel.');
	const poster = $derived(finish ? `/esp32-${finish.id}.webp` : '/montage-esp32.webp');
	const colors = [
		['3,3 V', '#e13d39'], ['5 V', '#eb7805'], ['GND', '#55565b'], ['Signaux', 'linear-gradient(to right, #008cb6 33%, #14925b 33% 66%, #7d4fc0 66%)']
	];

	onMount(() => {
		const controller = new AbortController();
		const { signal } = controller;
		function fallback() {
			failed = true;
			viewer = undefined;
			controller.abort();
		}
		canvas.addEventListener('webglcontextlost', fallback, { signal });
		import('$lib/montage')
			.then(({ loadMontage }) => signal.aborted ? undefined : loadMontage(canvas, points => markers = points, signal, !!finish))
			.then(scene => { if (!signal.aborted) viewer = scene; })
			.catch(fallback);
		return () => controller.abort();
	});

	$effect(() => {
		if (finish) {
			viewer?.showFinish(finish.id, withPms);
			return;
		}
		if (!selected) focus = '';
		viewer?.display(visible, selected?.id ?? null, active);
	});

	function showStage() {
		if (stage.getBoundingClientRect().top < 64) stage.scrollIntoView({ block: 'start' });
	}

	function toggle(id: string) {
		visible = visible.includes(id) ? visible.filter(name => name !== id) : [...visible, id];
		showStage();
	}
</script>

<div class="montage">
	<div class="viewport">
		<div class="stage dotted" bind:this={stage}>
			<img class:loaded={viewer} src={poster} alt={caption} width="1464" height="888" />
			<canvas bind:this={canvas} class:ready={viewer} aria-label="Vue 3D · {caption}"></canvas>
			{#if viewer && showLabels}
				{#each markers as point (point.id)}
					{@const part = parts.find(p => p.id === point.id)}
					{#if !finish && part && part.id !== 'esp32' && !selected}
						<a class="tag" href="#cablage-{part.id}" style:left="{point.x}%" style:top="{point.y}%">{part.name}</a>
					{:else}
						<span class="tag" class:endpoint={active} style:left="{point.x}%" style:top="{point.y}%">
							{#if active}
								{point.id === 'sensor' ? active.name : active.terminal}
							{:else}
								{part?.name ?? (finish ? point.id : 'Plaque d’essai')}
							{/if}
						</span>
					{/if}
				{/each}
			{/if}
		</div>
		{#if viewer}
			<div class="tools">
				<div>
					<button type="button" onclick={() => viewer?.view('top')}>Dessus</button>
					<button type="button" onclick={() => viewer?.view('bottom')}>Dessous</button>
				</div>
				<div>
					<button type="button" title="Afficher les repères" aria-pressed={showLabels} onclick={() => labels = !showLabels}><Tags size={17} /></button>
					<button type="button" title="Zoom arrière" onclick={() => viewer?.zoom(0.8)}><Minus size={17} /></button>
					<button type="button" title="Zoom avant" onclick={() => viewer?.zoom(1.25)}><Plus size={17} /></button>
					<button type="button" title="Recentrer la vue 3D" onclick={() => viewer?.view('perspective')}><RotateCcw size={17} /></button>
				</div>
			</div>
		{/if}
		{#if !finish}
			<div class="legend">
				{#each colors as [name, color]}<span><i style:background={color}></i>{name}</span>{/each}
			</div>
		{/if}
	</div>
	<aside>
		{#if finish}
			<div class="heading"><strong>MC-A</strong><span class="label-mono">Prototype</span></div>
			<nav class="finishes" aria-label="Finitions du multicapteur">
				{#each finishes as option}
					<a href="#{option.anchor}" aria-current={option === finish ? 'page' : undefined}>
						<img src="/esp32-{option.id}.webp" alt="" width="76" height="52" />
						<div><strong>{option.title}</strong><small>{option.detail}</small></div>
					</a>
				{/each}
			</nav>
			{#if viewer && !boardOnly}
				<label><input type="checkbox" bind:checked={withPms} onchange={showStage} /> Inclure le PMS5003</label>
			{:else if !viewer}
				<p role="status">{failed ? '3D interactive indisponible. Les six illustrations restent accessibles.' : 'Chargement de la vue 3D…'}</p>
			{/if}
			<a class="back" href="#pcb"><ArrowRight size={16} />Fabriquer cette carte</a>
		{:else if !viewer}
			<p role="status">{failed ? 'Vue 3D indisponible sur cet appareil. L’image montre le montage complet. Utilise le schéma 2D pour isoler un capteur.' : 'Chargement de la vue 3D…'}</p>
		{:else if selected}
			<a class="back" href="#cablage"><ArrowLeft size={16} />Vue d’ensemble</a>
			<div class="part">
				<img src={selected.image} alt="" width="60" height="60" />
				<div><strong>{selected.name}</strong><small>{selected.role}</small></div>
			</div>
			<div class="heading">
				<span>Isoler un fil</span>
				<button type="button" disabled={!active} onclick={() => { focus = ''; showStage(); }}>Tous les fils</button>
			</div>
			{#each pins as pin}
				<button type="button" class="wire" disabled={!pin.color} aria-pressed={active === pin} onclick={() => { focus = active === pin ? '' : pin.id; showStage(); }}>
					<i style:background={pin.color}></i>{pin.name}<span>{pin.target}</span>
				</button>
			{/each}
			<a class="button primary mt-4" href="#etape-{selected.step}">Étape {selected.step} · Branchement <ArrowRight size={16} /></a>
		{:else}
			<div class="heading">
				<strong>Capteurs · {visible.length}/{sensors.length}</strong>
				<button type="button" onclick={() => visible = visible.length ? [] : sensors.map(sensor => sensor.id)}>{visible.length ? 'Tout masquer' : 'Tout afficher'}</button>
			</div>
			{#each sensors as sensor}
				{@const shown = visible.includes(sensor.id)}
				<div class="sensor" class:hidden-sensor={!shown}>
					<button type="button" title="{shown ? 'Masquer' : 'Afficher'} le {sensor.name}" aria-label="Afficher le {sensor.name}" aria-pressed={shown} onclick={() => toggle(sensor.id)}>
						{#if shown}<Eye size={18} />{:else}<EyeOff size={18} />{/if}
					</button>
					<a href="#cablage-{sensor.id}" title="Isoler le {sensor.name}">
						<img width="45" height="45" alt="" src={sensor.image} />
						<div><strong>{sensor.name}</strong><small>{sensor.role}{sensor.id === 'pms5003' ? ' · option' : ''}</small></div>
						<ChevronRight size={16} />
					</a>
				</div>
			{/each}
		{/if}
	</aside>
</div>
{#if finish}
	<div class="help">
		<p>{viewer ? 'Fais glisser pour tourner. Active les repères pour identifier les éléments.' : caption}</p>
		<a href={poster} download><Download size={15} />Image HD{boardOnly ? '' : ' avec PMS5003'}</a>
	</div>
	<p class="description" aria-live="polite"><strong>{finish.title}.</strong> {finish.description}
		{#if viewer && !withPms && !boardOnly && finish.id !== 'ferme'}L’emplacement à gauche est libre car le PMS5003 est masqué.{/if}
	</p>
{:else}
	<div class="help">
		<p>{viewer ? 'Fais glisser pour tourner, pince ou utilise la molette pour zoomer.' : 'Vue complète avec le PMS5003 en option.'}
			{#if viewer && !selected}L’œil masque un capteur, son nom isole ses fils.{/if}
		</p>
		<a href="/cablage-esp32.webp" download><Download size={15} />Plan annoté HD</a>
	</div>
	<p class="note">Plaque représentée en partie et tournée d’un quart de tour : 3,3 V à droite et 5 V à gauche dans la vue initiale. Suis les inscriptions de tes modules, pas leur position sur le dessin. Les couleurs du câble PMS5003 peuvent varier.</p>
{/if}

<style>
	.montage { display: grid; grid-template-columns: minmax(0, 1fr) 268px; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
	.viewport { display: flex; flex-direction: column; min-width: 0; background: var(--subtle); }
	.stage { position: relative; flex: 1; width: 100%; min-height: 0; aspect-ratio: 1.61; overflow: hidden; scroll-margin-top: 72px; }
	canvas, .stage img { position: absolute; width: 100%; height: 100%; object-fit: contain; }
	canvas, .loaded { visibility: hidden; }
	canvas.ready { visibility: visible; cursor: grab; }
	canvas:active { cursor: grabbing; }
	.tag { position: absolute; transform: translate(-50%,-50%); font: 650 clamp(10px, .95vw, 13px) var(--font-mono); padding: 2px 6px; border-radius: 5px; white-space: nowrap; background: var(--surface); box-shadow: 0 1px 5px #1112; border: 1px solid var(--line); }
	span.tag { pointer-events: none; }
	.tag:hover, .endpoint { color: var(--accent-text); border-color: var(--accent); }
	.endpoint { margin-top: -25px; }
	.endpoint::before, .endpoint::after { content: ''; position: absolute; top: 100%; left: 50%; background: var(--accent); width: 2px; height: 14px; transform: translateX(-50%); }
	.endpoint::after { top: calc(50% + 25px); width: 8px; height: 8px; border-radius: 50%; transform: translate(-50%, -50%); border: 1.5px solid #fff; }
	aside { padding: 16px; border-left: 1px solid var(--line); display: flex; flex-direction: column; gap: 5px; font-size: 14px; }
	.heading, .sensor, .sensor a, .part, .tools, .tools div, .legend, .legend span, .help, .help a, .back, .wire { display: flex; align-items: center; }
	.heading, .tools, .help { justify-content: space-between; gap: 8px; flex-wrap: wrap; }
	.heading { margin-bottom: 4px; }
	.heading strong { font-size: 16px; letter-spacing: -.035em; }
	.heading .label-mono { font-size: 11px; color: var(--accent-text); }
	.finishes { display: grid; gap: 8px; }
	.finishes a { display: flex; align-items: center; gap: 10px; padding: 6px; line-height: 1.45; border: 1px solid var(--line); border-radius: 10px; }
	.finishes a:hover, .finishes a[aria-current] { border-color: var(--accent); color: var(--accent-text); }
	.finishes a[aria-current] { background: var(--tint); }
	.finishes img { width: 32%; }
	label { display: flex; gap: 10px; align-items: center; cursor: pointer; font-size: 13px; font-weight: 700; min-height: 42px; margin-top: 8px; }
	label input { accent-color: var(--accent); width: 17px; height: 17px; }
	.description { margin-top: 14px; color: var(--body); }
	.description strong { color: var(--ink); }
	.heading button, .back, .help a { font-size: 13px; font-weight: 700; color: var(--accent-text); min-height: 32px; gap: 6px; }
	.heading button:disabled { color: var(--muted); }
	.sensor { border-top: 1px solid var(--line); gap: 4px; flex: 1; }
	.sensor a { flex: 1; gap: 8px; min-height: 58px; line-height: 1.45; }
	.sensor a div { flex: 1; }
	.sensor a:hover, .heading button:enabled:hover, .back:hover, .help a:hover { color: var(--accent-text); text-decoration: underline; }
	.sensor button, .tools button { display: grid; place-items: center; min-width: 36px; height: 36px; border-radius: 7px; color: var(--body); }
	.sensor button:hover, .tools button:hover, .tools button[aria-pressed=true] { background: var(--tint); color: var(--accent-text); }
	.hidden-sensor { color: var(--muted); }
	.hidden-sensor img { opacity: .45; }
	small { display: block; font-size: 12px; color: var(--muted); }
	.part { gap: 14px; margin: 8px 0; font-size: 17px; }
	.wire { width: 100%; padding: 11px 6px; gap: 7px; font: 600 12px var(--font-mono); border: 1px solid var(--line); border-radius: 7px; }
	.wire span { margin-left: auto; }
	.wire:enabled:hover, .wire[aria-pressed=true] { background: var(--tint); border-color: var(--accent); }
	.wire:disabled { color: var(--muted); border-style: dashed; }
	i { width: 17px; height: 5px; border-radius: 4px; outline: 1px solid #8885; }
	.tools { padding: 5px 12px; }
	.tools div { padding: 2px; background: var(--surface); border-radius: 9px; border: 1px solid var(--line); }
	.tools button { padding: 0 9px; font-size: 13px; font-weight: 700; }
	.legend { flex-wrap: wrap; gap: 8px 18px; justify-content: center; padding: 10px 0 14px; font-size: 12px; font-weight: 650; }
	.legend span { gap: 6px; }
	.help, .note { font-size: 13px; color: var(--muted); margin-top: 8px; }
	.help a { white-space: nowrap; }
	@media (width < 1000px) {
		.montage { grid-template-columns: 1fr; }
		.finishes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		aside { border: 0; border-top: 1px solid var(--line); }
		aside:has(.sensor) { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 0 8px; }
		.heading { grid-column: 1/-1; }
		.stage { flex: auto; }
	}
	@media (width < 620px) {
		.montage { margin-inline: -12px; }
		.finishes small { display: none; }
		.finishes a { font-size: 12px; padding: 8px 4px; gap: 4px; }
		aside { padding: 10px; }
		.stage { aspect-ratio: 1.25; }
		.tag { font-size: 9px; padding: 1px 3px; }
		.legend { gap: 9px; font-size: 11px; }
		.legend span { gap: 3px; }
		.tools { padding-inline: 5px; gap: 3px; justify-content: space-around; }
		.tools button { padding-inline: 5px; min-width: 31px; font-size: 12px; }
		.sensor { gap: 0; }
		.sensor a { gap: 2px; font-size: 12px; }
		.sensor img { display: none; }
		small { font-size: 11px; }
	}
	@media print {
		.montage { display: block; }
		aside, canvas, .tag, .tools, .help { display: none; }
		.loaded { visibility: visible; }
	}
</style>
