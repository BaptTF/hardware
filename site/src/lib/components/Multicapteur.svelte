<script lang="ts">
	import { onMount } from 'svelte';
	import { BookOpen, Cable, ChartNoAxesColumnIncreasing, Check, ChevronDown, CircleHelp, Clock3, CodeXml, Layers, Package, Printer, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { MULTICAPTEUR_TUTORIAL as steps } from '$lib/data/projects';
	import { parts, twoDigits, isComplete, type Part } from '$lib/data/guide';
	import { checklist } from '$lib/stores/checklist.svelte';
	import AssemblyStep from './AssemblyStep.svelte';
	import Reference from './Reference.svelte';

	const tabs = [
		{ id: 'tutoriel', label: 'Tutoriel', icon: BookOpen },
		{ id: 'achats', label: 'Matériel', icon: Package },
		{ id: 'cablage', label: 'Câblage', icon: Cable },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml },
		{ id: 'depannage', label: 'Dépannage', icon: CircleHelp }
	];
	const callouts = [
		{ id: 'bme280', x: 80, y: 132, path: 'M80 132V88L56 64H12', left: '2%', top: '9%' },
		{ id: 'esp32', x: 235, y: 258, path: 'M235 258L170 323H91', left: '13%', top: '75%' },
		{ id: 'bh1750', x: 533, y: 109, path: 'M533 109L605 37H668', left: '90%', top: '3%' },
		{ id: 'scd41', x: 486, y: 267, path: 'M486 267L545 326H628', left: '84%', top: '76%' }
	];

	let resume = $state(1);
	let expanded = $state(false);
	let selected = $state<Part>(parts[0]);
	let dialog: HTMLDialogElement;
	let confirmReset = $state(false);
	const hash = $derived(page.url.hash.slice(1));
	const section = $derived(tabs.find(tab => tab.id === hash)?.id ?? 'tutoriel');
	const requested = $derived(steps.find(step => hash === `etape-${step.number}`));
	const current = $derived(requested ?? steps[resume - 1]);
	const allIds = steps.flatMap(step => [step.id, `${step.id}-skip`]);
	const done = $derived(steps.filter(isComplete).length);

	onMount(() => {
		checklist.init();
		resume = steps.find(step => !isComplete(step))?.number ?? steps.length;
	});

	$effect(() => {
		if (requested) resume = requested.number;
	});

	function showPart(part: Part) {
		selected = part;
		dialog.showModal();
	}

	function reset() {
		checklist.resetKeys(allIds);
		resume = 1;
		confirmReset = false;
	}
</script>

<svelte:head>
	<title>Multicapteur ESP32 — Hardware Journey</title>
	<meta name="description" content="Assemble ton multicapteur ESP32 pour Home Assistant. Tutoriel illustré en 16 étapes, matériel, câblage de chaque capteur et firmware ESPHome." />
</svelte:head>

<!-- Hero -->
<section class="hero" id="overview">
	<div class="wrap">
		<div class="intro">
			<p class="eyebrow label-mono">Guide de montage</p>
			<h1>Multicapteur <span>ESP32</span></h1>
			<p class="description">Assemble ton capteur d’ambiance connecté, de la première soudure à l’intégration dans Home Assistant.</p>
			<ul class="facts">
				<li><Layers size={18} />{steps.length} étapes</li>
				<li title="Hors tests et calibration"><Clock3 size={18} />≈ 3 h de montage</li>
				<li><ChartNoAxesColumnIncreasing size={19} />Intermédiaire</li>
			</ul>
		</div>
		<div class="art">
			<img fetchpriority="high" src="/multicapteur.webp" width="1880" height="1100" alt="Vue illustrative de l’ESP32 et de ses trois capteurs I²C, sans indication de brochage" />
			{#each callouts as point}
				{@const part = parts.find(p => p.id === point.id)!}
				<button type="button" class="callout" style:left={point.left} style:top={point.top} onclick={() => showPart(part)} aria-label="Identifier {part.name}">{part.name}</button>
				<svg viewBox="0 0 670 392" aria-hidden="true">
					<path d={point.path} stroke="currentColor" fill="none" stroke-width="1.1" />
					<circle cx={point.x} cy={point.y} r="5.5" stroke="white" stroke-width="2" fill="var(--accent)" />
				</svg>
			{/each}
		</div>
	</div>
</section>

<!-- Sub-navigation -->
<div class="targets">
	{#each tabs as tab}<span id={tab.id}></span>{/each}
	{#each steps as step}<span id="etape-{step.number}"></span>{/each}
</div>
<div class="tabs">
	<div class="wrap flex items-center justify-between gap-4">
		<nav class="no-scrollbar" aria-label="Sections du guide">
			{#each tabs as tab}
				<a href={tab.id === 'tutoriel' ? `#etape-${current.number}` : `#${tab.id}`} aria-current={section === tab.id ? 'page' : undefined} onclick={() => expanded = false}>
					<tab.icon size={18} />{tab.label}
				</a>
			{/each}
		</nav>
		<button class="print" type="button" onclick={() => window.print()} title={section === 'tutoriel' ? 'Imprimer cette étape' : 'Imprimer cette section'}><Printer size={17} /><span>Imprimer</span></button>
	</div>
</div>

<div class="wrap content">
	{#if section === 'tutoriel'}
		<!-- Step-by-step tutorial -->
		<div class="guide">
			<aside class="panel" class:expanded>
				<div class="progression">
					<div class="flex items-center justify-between gap-2">
						<h2>Progression</h2>
						<span class="font-mono text-[13px] font-semibold">{done} <span class="text-[var(--muted)]">/ {steps.length}</span></span>
					</div>
					<progress value={done} max={steps.length} aria-label="Étapes terminées"></progress>
					<button type="button" class="mobile-steps" aria-expanded={expanded} onclick={() => expanded = !expanded}>
						<span>Étape {current.number} · {current.label}</span><ChevronDown size={18} class={expanded ? 'rotate-180' : ''} />
					</button>
				</div>
				<nav class="steps" aria-label="Étapes du montage">
					{#each steps as step, i}
						{@const checked = checklist.isChecked(step.id)}
						{@const skipped = checklist.isChecked(`${step.id}-skip`)}
						{#if steps[i-1]?.phase !== step.phase}
							<h3 class="label-mono">{step.phase}</h3>
						{/if}
						<a href="#etape-{step.number}" class:checked aria-current={step === current ? 'step' : undefined} onclick={() => expanded = false}>
							<span class="number">
								{#if checked}<Check size={15} aria-label="Terminée" />{:else if skipped}<span aria-label="Passée">–</span>{:else}{step.number}{/if}
							</span>
							{step.label}
						</a>
					{/each}
					{#if done}
						<div class="reset">
							{#if confirmReset}
								<p>Effacer la progression de ce guide ?</p>
								<button type="button" onclick={() => confirmReset = false}>Annuler</button>
								<a href="#etape-1" class="text-link ml-3" onclick={reset}>Réinitialiser</a>
							{:else}
								<button type="button" onclick={() => confirmReset = true}>Réinitialiser la progression</button>
							{/if}
						</div>
					{/if}
				</nav>
			</aside>
			<div class="min-w-0">
				{#key current.id}
					<AssemblyStep step={current} {showPart} {done} />
				{/key}
			</div>
		</div>
	{:else}
		<Reference {section} {showPart} />
	{/if}
</div>

<dialog bind:this={dialog} class="panel" aria-labelledby="part-name" closedby="any">
	<button type="button" class="square absolute top-4 right-4" aria-label="Fermer" onclick={() => dialog.close()}><X size={18} /></button>
	<div class="dotted p-5"><img class="mx-auto size-56 object-contain" src={selected.image} alt={selected.name} /></div>
	<div class="space-y-3 p-6">
		<p class="label-mono text-[var(--accent-text)]">{selected.role}</p>
		<h2 class="title" id="part-name">{selected.name}</h2>
		<p class="text-[15px] leading-relaxed text-[var(--body)]">{selected.identify}</p>
		<p class="text-sm text-[var(--muted)]">Illustration indicative. Suis les inscriptions de ta carte, pas l’ordre des broches sur l’image.</p>
		<a class="button primary" href="#etape-{selected.step}" onclick={() => dialog.close()}>Voir l’étape {twoDigits(selected.step)}</a>
	</div>
</dialog>

<style>
	.hero { position: relative; overflow: hidden; background: var(--paper); }
	.hero::before {
		content: ''; position: absolute; inset: 0;
		background: radial-gradient(var(--dot) .9px, transparent 1.1px) center/18px 18px;
		mask-image: linear-gradient(to right, transparent 23%, black 71%);
	}
	.hero .wrap { position: relative; display: grid; grid-template-columns: 50% 50%; align-items: center; }
	.intro { padding-block: 54px; z-index: 1; }
	.eyebrow { display: flex; align-items: center; gap: 11px; font-size: 13px; letter-spacing: .115em; color: var(--accent-text); }
	.eyebrow::before { content: ''; width: 27px; height: 2px; background: var(--accent); }
	h1 { margin-top: 15px; font-size: clamp(38px, 4.58vw, 63px); letter-spacing: -.054em; word-spacing: .035em; font-weight: 800; line-height: 1.13; }
	h1 span { color: var(--accent); }
	.description { font-size: clamp(16px, 1.35vw, 18px); max-width: 495px; line-height: 1.62; margin-top: 16px; color: var(--body); }
	.facts, .facts li { display: flex; align-items: center; }
	.facts { gap: 18px; margin-top: 28px; color: var(--body); font-size: 14px; font-weight: 650; }
	.facts li { gap: 9px; }
	.facts li + li::before { content: ''; height: 15px; width: 1px; margin-right: 9px; background: var(--dot); }
	.art { width: 100%; position: relative; margin-block: 6px; }
	.art img { width: 100%; mask-image: linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent), linear-gradient(transparent, #000 10%, #000 84%, transparent); mask-composite: intersect; }
	.art svg { position: absolute; inset: 0; width: 100%; color: var(--muted); pointer-events: none; }
	.callout { position: absolute; z-index: 1; font: 600 clamp(11px, .9vw, 13px) var(--font-mono); padding: 2px 3px; white-space: nowrap; }
	.callout::after { content: ''; position: absolute; inset: -7px; }
	.callout:hover, .callout:hover + svg { color: var(--accent); }
	.targets { position: relative; }
	.targets span { position: absolute; top: 0; }
	.tabs { position: sticky; z-index: 15; top: 0; background: var(--surface); border-block: 1px solid var(--line); }
	.tabs nav { display: flex; gap: clamp(18px, 2.8vw, 40px); overflow-x: auto; }
	.tabs a, .print { display: flex; align-items: center; gap: 9px; color: var(--muted); font-weight: 650; font-size: 15px; }
	.tabs a { height: 62px; border-bottom: 3px solid transparent; padding: 3px 2px 0; }
	.tabs a[aria-current] { color: var(--accent-text); border-color: var(--accent); font-weight: 750; }
	.tabs a:hover, .print:hover { color: var(--accent-text); }
	.print { font-size: 14px; }
	.content { padding: 32px 0 64px; }
	.guide { display: grid; grid-template-columns: minmax(260px, 24%) 1fr; align-items: start; gap: 28px; }
	.progression { padding: 22px 22px 20px; border-bottom: 1px solid var(--line); }
	.progression h2 { font-size: 16px; letter-spacing: -.03em; font-weight: 800; }
	progress { appearance: none; height: 6px; width: 100%; margin-top: 14px; display: block; border: 0; border-radius: 6px; background: var(--line); overflow: hidden; }
	progress::-webkit-progress-bar { background: var(--line); }
	progress::-webkit-progress-value { background: var(--accent); }
	progress::-moz-progress-bar { background: var(--accent); }
	.steps { padding: 0 12px 18px; }
	.steps h3 { font-size: 11.5px; color: var(--muted); margin: 24px 11px 9px; }
	.steps > a { position: relative; display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 9px; font-size: 14px; font-weight: 600; color: var(--body); }
	.number { display: grid; place-items: center; width: 25px; height: 25px; border-radius: 50%; font: 500 12px var(--font-mono); border: 1px solid var(--line); background: var(--surface); color: var(--muted); }
	.steps > a:has(+ a)::after { content: ''; position: absolute; width: 1px; background: var(--line); left: 22px; top: calc(50% + 12.5px); height: 20px; }
	.steps a:hover { background: var(--subtle); }
	.steps a[aria-current] { color: var(--accent-text); background: var(--tint); font-weight: 750; }
	.steps a[aria-current] .number { background: var(--accent); border-color: transparent; color: white; }
	.steps a.checked .number { background: #167955; border-color: transparent; color: white; }
	.reset { margin: 16px 10px 0; padding-top: 15px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }
	.reset p { margin-bottom: 10px; font-weight: 700; }
	.mobile-steps { display: none; }
	dialog { margin: auto; width: min(440px, 92vw); padding: 0; color: var(--ink); }
	dialog::backdrop { background: #1010149c; backdrop-filter: blur(3px); }
	@media (width < 1100px) {
		.facts { font-size: 13px; gap: 10px; }
		.facts li { gap: 6px; }
		.facts li + li::before { margin-right: 4px; }
		.intro { padding-block: 36px; }
		.guide { gap: 18px; }
		.description { max-width: 94%; }
		.callout { font-size: 10px; padding: 0; }
	}
	@media (width < 900px) {
		.guide { display: block; }
		aside { margin-bottom: 15px; }
		aside:not(.expanded) .steps { display: none; }
		.progression { padding: 14px 18px; border-bottom: 0; }
		.mobile-steps { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 13px; font-size: 14px; font-weight: 700; text-align: left; }
		.progression h2 { font-size: 14px; }
		progress { margin-top: 10px; height: 5px; }
		.facts { gap: 10px; font-size: 12px; flex-wrap: wrap; margin-top: 17px; }
		.facts li + li::before, .print { display: none; }
		.tabs nav { justify-content: space-between; width: 100%; }
		.callout { font-size: 9px; }
	}
	@media (width < 780px) {
		.hero .wrap { display: block; }
		.hero::before { mask-image: linear-gradient(transparent 32%, black 70%); }
		.intro { padding: 30px 0 0; }
		.eyebrow { font-size: 11px; }
		h1 { font-size: clamp(30px, 8.9vw, 46px); margin-top: 10px; }
		.description { font-size: 15px; margin-top: 10px; max-width: 500px; line-height: 1.55; }
		.facts { gap: 12px; font-size: clamp(10px, 3vw, 14px); }
		.facts li { gap: 5px; }
		.facts :global(svg) { width: 15px; }
		.art { max-width: 420px; margin: 14px auto 5px; }
		.tabs nav { gap: 0; }
		.tabs a { height: 60px; padding-inline: 0; font-size: clamp(10px, 2.8vw, 13px); flex-direction: column; gap: 4px; justify-content: center; }
		.tabs a:focus-visible { outline-offset: -3px; }
		.content { padding-block: 17px 40px; }
	}
	@media print {
		.hero, .tabs, aside { display: none; }
		.guide { display: block; }
		.content { padding: 0; }
	}
</style>
