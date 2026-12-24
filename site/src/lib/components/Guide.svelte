<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { onMount, untrack, type Snippet } from 'svelte';
	import { BookOpen, Check, ChevronDown, Layers, Printer } from '@lucide/svelte';
	import { page } from '$app/state';
	import type { AssemblyStep as Step } from '$lib/data/projects';
	import { isComplete, type Part } from '$lib/data/guide';
	import { checklist } from '$lib/stores/checklist.svelte';
	import AssemblyStep from './AssemblyStep.svelte';

	type Item = { label: string; icon: typeof BookOpen };
	interface Props {
		steps: Step[];
		sections: (Item & { id: string; anchors?: string[] })[];
		eyebrow: string;
		title: string;
		accent: string;
		description: string;
		facts: Item[];
		image: string;
		alt: string;
		options?: Snippet;
		annotations?: Snippet;
		visual?: Snippet<[Step]>;
		showPart?: (part: Part) => void;
		completion: string;
		children: Snippet<[string]>;
	}
	let { steps, sections, eyebrow, title, accent, description, facts, image, alt, options, annotations, visual, showPart, completion, children }: Props = $props();
	const tabs = $derived([
		{ id: 'tutoriel', label: t('Tutoriel', 'Tutorial'), icon: BookOpen, anchors: [] },
		...sections
	]);

	let resume = $state(1);
	let expanded = $state(false);
	let confirmReset = $state(false);
	const hash = $derived(page.url.hash.slice(1));
	const section = $derived(tabs.find(tab => tab.id === hash || tab.anchors?.includes(hash))?.id ?? 'tutoriel');
	const requested = $derived(steps.find(step => hash === `etape-${step.number}`));
	const current = $derived(requested ?? steps[resume - 1]);
	const allIds = $derived(steps.flatMap(step => [step.id, `${step.id}-skip`]));
	const done = $derived(steps.filter(isComplete).length);

	onMount(() => {
		checklist.init();
	});

	// Each version of a guide has its own progress. Translations share it.
	const guide = $derived(steps[0].id);
	$effect(() => {
		void guide;
		resume = untrack(() => steps.find(step => !isComplete(step))?.number ?? steps.length);
	});

	$effect(() => {
		if (requested) resume = requested.number;
	});

	function reset() {
		checklist.resetKeys(allIds);
		resume = 1;
		confirmReset = false;
	}
</script>

<!-- Hero -->
<section class="hero" id="overview">
	<div class="wrap">
		<div class="intro">
			<p class="eyebrow label-mono">{eyebrow}</p>
			<h1>{title} <span>{accent}</span></h1>
			<p class="description">{description}</p>
			<ul class="facts">
				<li><Layers size={18} />{steps.length} {t('étapes', 'steps')}</li>
				{#each facts as fact}<li><fact.icon size={18} />{fact.label}</li>{/each}
			</ul>
			{@render options?.()}
		</div>
		<div class="art">
			<img fetchpriority="high" src={image} width="1880" height="1100" {alt} />
			{@render annotations?.()}
		</div>
	</div>
</section>

<!-- Sub-navigation -->
<div class="targets">
	{#each tabs as tab}
		<span id={tab.id}></span>
		{#each tab.anchors ?? [] as anchor}<span id={anchor}></span>{/each}
	{/each}
	{#each steps as step}<span id="etape-{step.number}"></span>{/each}
</div>
<div class="tabs">
	<div class="wrap flex items-center justify-between gap-4">
		<nav class="no-scrollbar" aria-label={t('Sections du guide', 'Guide sections')}>
			{#each tabs as tab}
				<a href={tab.id === 'tutoriel' ? `#etape-${current.number}` : `#${tab.id}`} aria-current={section === tab.id ? 'page' : undefined} onclick={() => expanded = false}>
					<tab.icon size={18} />{tab.label}
				</a>
			{/each}
		</nav>
		<button class="print" type="button" onclick={() => window.print()} title={section === 'tutoriel' ? t('Imprimer cette étape', 'Print this step') : t('Imprimer cette section', 'Print this section')}><Printer size={17} /><span>{t('Imprimer', 'Print')}</span></button>
	</div>
</div>

<div class="wrap content">
	{#if section === 'tutoriel'}
		<!-- Step-by-step tutorial -->
		<div class="guide">
			<aside class="panel" class:expanded>
				<div class="progression">
					<div class="flex items-center justify-between gap-2">
						<h2>{t('Progression', 'Progress')}</h2>
						<span class="font-mono text-[13px] font-semibold">{done} <span class="text-[var(--muted)]">/ {steps.length}</span></span>
					</div>
					<progress value={done} max={steps.length} aria-label={t('Étapes terminées', 'Completed steps')}></progress>
					<button type="button" class="mobile-steps" aria-expanded={expanded} onclick={() => expanded = !expanded}>
						<span>{t('Étape', 'Step')} {current.number} · {current.label}</span><ChevronDown size={18} class={expanded ? 'rotate-180' : ''} />
					</button>
				</div>
				<nav class="steps" aria-label={t('Étapes du montage', 'Assembly steps')}>
					{#each steps as step, i}
						{@const checked = checklist.isChecked(step.id)}
						{@const skipped = checklist.isChecked(`${step.id}-skip`)}
						{#if steps[i-1]?.phase !== step.phase}
							<h3 class="label-mono">{step.phase}</h3>
						{/if}
						<a href="#etape-{step.number}" class:checked aria-current={step === current ? 'step' : undefined} onclick={() => expanded = false}>
							<span class="number">
								{#if checked}<Check size={15} aria-label={t('Terminée', 'Complete')} />{:else if skipped}<span aria-label={t('Passée', 'Skipped')}>–</span>{:else}{step.number}{/if}
							</span>
							{step.label}
						</a>
					{/each}
					{#if done}
						<div class="reset">
							{#if confirmReset}
								<p>{t('Effacer la progression de ce guide ?', 'Clear progress for this guide?')}</p>
								<button type="button" onclick={() => confirmReset = false}>{t('Annuler', 'Cancel')}</button>
								<a href="#etape-1" class="text-link ml-3" onclick={reset}>{t('Réinitialiser', 'Reset')}</a>
							{:else}
								<button type="button" onclick={() => confirmReset = true}>{t('Réinitialiser la progression', 'Reset progress')}</button>
							{/if}
						</div>
					{/if}
				</nav>
			</aside>
			<div class="min-w-0">
				{#key current.id}
					<AssemblyStep step={current} {steps} {showPart} {done} {visual} {completion} />
				{/key}
			</div>
		</div>
	{:else}
		{@render children(section)}
	{/if}
</div>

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
	.art :global(svg) { position: absolute; inset: 0; width: 100%; color: var(--muted); pointer-events: none; }
	.art :global(.callout) { position: absolute; z-index: 1; font: 600 clamp(9px, .94vw, 13px) var(--font-mono); padding: 2px 3px; white-space: nowrap; }
	.art :global(.callout)::after { content: ''; position: absolute; inset: -7px; }
	.art :global(.callout:hover), .art :global(.callout:hover + svg) { color: var(--accent); }
	.targets { position: relative; }
	.targets span { position: absolute; top: 0; }
	.tabs { position: sticky; z-index: 15; top: 0; background: var(--surface); border-block: 1px solid var(--line); }
	.tabs nav { display: flex; gap: clamp(18px, 2.8vw, 40px); overflow-x: auto; }
	.tabs a, .print { display: flex; align-items: center; gap: 9px; color: var(--muted); font-weight: 650; font-size: 15px; }
	.tabs a { height: 62px; border-bottom: 3px solid transparent; padding: 3px 2px 0; }
	.tabs a[aria-current] { color: var(--accent-text); border-color: var(--accent); font-weight: 750; }
	.tabs a:hover, .print:hover { color: var(--accent-text); }
	.tabs nav:has(a:nth-child(8)) { gap: clamp(12px, 1.6vw, 23px); }
	.tabs nav:has(a:nth-child(8)) a { white-space: nowrap; gap: 5px; }
	@media (width < 1100px) {
		.tabs nav:has(a:nth-child(8)) { width: 100%; justify-content: space-between; gap: 7px; }
		.tabs nav:has(a:nth-child(8)) a { flex-direction: column; font-size: clamp(11px, 1.8vw, 14px); }
		.tabs nav:has(a:nth-child(8)) + .print { display: none; }
	}
	@media (width < 570px) {
		.tabs nav:has(a:nth-child(8)) { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
		.tabs nav:has(a:nth-child(8)) a { flex-direction: row; font-size: clamp(10px, 2.6vw, 13px); height: 38px; justify-content: center; gap: 3px; }
		.tabs nav:has(a:nth-child(8)) :global(svg) { width: 14px; }
	}
	@media (width < 400px) {
		.tabs nav:has(a:nth-child(8)) :global(svg) { display: none; }
	}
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
	@media (width < 1100px) {
		.facts { font-size: 13px; gap: 10px; }
		.facts li { gap: 6px; }
		.facts li + li::before { margin-right: 4px; }
		.intro { padding-block: 36px; }
		.guide { gap: 18px; }
		.description { max-width: 94%; }
		.art :global(.callout) { padding: 0; }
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
