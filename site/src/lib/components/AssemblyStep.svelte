<script lang="ts">
	import { ArrowLeft, ArrowRight, Box, Check, ChevronLeft, ChevronRight, CircleCheck, Clock3, Info, ListChecks, Package, Search, TriangleAlert, Unplug } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import type { AssemblyStep } from '$lib/data/projects';
	import { parts, twoDigits, isComplete, type Part } from '$lib/data/guide';
	import { checklist } from '$lib/stores/checklist.svelte';
	import RichText from './RichText.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import StepVisual from './StepVisual.svelte';
	import PinGuide from './PinGuide.svelte';

	let { step, steps, showPart, done, visual, completion }: {
		step: AssemblyStep;
		steps: AssemblyStep[];
		showPart?: (part: Part) => void;
		done: number;
		visual?: Snippet<[AssemblyStep]>;
		completion: string;
	} = $props();
	const prev = $derived(steps[step.number - 2]);
	const next = $derived(steps[step.number]);
	const checked = $derived(checklist.isChecked(step.id));
	const skipped = $derived(checklist.isChecked(`${step.id}-skip`));
	const hardware = $derived(!visual && (step.number >= 6 && step.number <= 12 || step.number === 15));

	function toggle(skip = false) {
		const skipId = `${step.id}-skip`;
		if (skip && checked || !skip && skipped) checklist.resetKeys([skip ? step.id : skipId]);
		checklist.toggle(skip ? skipId : step.id);
	}
</script>

<article class="sheet panel">
	<div class="flex items-center justify-between gap-3">
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
			<span class="label-mono badge">Étape {twoDigits(step.number)}</span>
			<span class="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)]"><Clock3 size={15} /> {step.duration}</span>
			{#if step.optional}<span class="text-xs font-bold text-[var(--muted)]">Facultatif</span>{/if}
		</div>
		<div class="flex shrink-0 gap-2 print:hidden">
			{#if prev}
				<a class="square" href="#etape-{prev.number}" title={prev.title} aria-label="Étape précédente"><ChevronLeft size={18} /></a>
			{:else}
				<button type="button" class="square" disabled aria-label="Étape précédente"><ChevronLeft size={18} /></button>
			{/if}
			{#if next}
				<a class="square" href="#etape-{next.number}" title={next.title} aria-label="Étape suivante"><ChevronRight size={18} /></a>
			{:else}
				<button type="button" class="square" disabled aria-label="Étape suivante"><ChevronRight size={18} /></button>
			{/if}
		</div>
	</div>
	<h2 class="title mt-4">{step.title}</h2>
	<p class="lead"><RichText text={step.summary} /></p>

	{#if hardware || step.warning}
		<div class="notice bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
			{#if hardware}<Unplug size={20} />{:else}<TriangleAlert size={20} />{/if}
			<div>
				{#if hardware}<strong>Débranche l’USB avant de toucher au câblage.</strong>{/if}
				{#if step.warning} <RichText text={step.warning} />{:else} Garde les modules déjà testés en place.{/if}
			</div>
		</div>
	{/if}

	{#if visual}
		{@render visual(step)}
	{:else if step.number === 1}
		<div class="parts">
			{#each parts.slice(0, 6) as part}
				<button class="part" type="button" onclick={() => showPart?.(part)} aria-label="Agrandir et identifier : {part.name}">
					<img src={part.image} width="760" height="760" alt="" />
					<strong>{part.name}</strong>
					<span>{part.role}</span>
					<Search size={14} />
				</button>
			{/each}
		</div>
		<div class="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px] font-semibold text-[var(--muted)] print:hidden">
			<span class="inline-flex items-center gap-1.5"><Info size={15} />Sélectionne un composant pour l’agrandir.</span>
			<a class="inline-flex items-center gap-1.5 text-[var(--accent-text)] hover:underline" href="#cablage"><Box size={16} />Montage 3D</a>
			<a class="inline-flex items-center gap-1.5 text-[var(--accent-text)] hover:underline" href="#achats">Liste complète <ArrowRight size={15} /></a>
		</div>
	{:else if step.module}
		<PinGuide module={step.module} />
		<a class="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent-text)] hover:underline print:hidden" href="#cablage-{step.module}"><Box size={16} />Voir ces branchements en 3D</a>
	{:else}
		<StepVisual number={step.number} />
	{/if}
	{#if step.needs}
		<section class="equipment">
			<h3><Package size={19} />À prévoir</h3>
			<ul>
				{#each step.needs as item}<li><RichText text={item} /></li>{/each}
			</ul>
			{#if !visual && step.number === 2}<a class="text-link" href="/outillage/">Préparer ta visite au Square</a>{/if}
			{#if !visual && step.number === 3}<a class="text-link" href="#firmware">Consulter les fichiers du firmware</a>{/if}
		</section>
	{/if}

	<section>
		<h3><ListChecks size={21} />Marche à suivre</h3>
		<ol>
			{#each step.details as detail, i}
				<li>
					<span>{i + 1}</span>
					<div>
						<RichText text={detail} />
						{#if step.command && step.commandAfter === i + 1}
							<div class="mt-3"><CodeBlock code={step.command} filename={step.filename ?? 'Terminal'} /></div>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
		{#if step.module && !step.optional}
			<p class="my-4">Vérifie les connexions, puis rebranche l’USB. Dans le dossier <code>firmware</code>, ouvre les journaux de la carte. Si le scan du démarrage est passé, sélectionne le port USB et appuie brièvement sur EN.</p>
			<CodeBlock code={step.command ?? 'esphome logs salon.yaml'} filename="Terminal" />
		{/if}
	</section>
	{#if step.check}
		<section class="success">
			<h3><CircleCheck size={20} />Résultat attendu</h3>
			<ul>
				{#each step.check as item}<li><RichText text={item} /></li>{/each}
			</ul>
		</section>
	{/if}
	{#if step.troubleshooting}
		<details>
			<summary>Si ça ne marche pas</summary>
			{#each step.troubleshooting as issue}
				<p class="mt-3 font-bold"><RichText text={issue.problem} /></p>
				<p><RichText text={issue.fix} /></p>
			{/each}
		</details>
	{/if}
	<div class="actions">
		<button type="button" class="status" aria-pressed={checked} onclick={() => toggle()}>
			<span class:checked>{#if checked}<Check size={16} />{/if}</span>{checked ? 'Étape terminée' : 'Marquer comme terminée'}
		</button>
		{#if step.optional}
			<button type="button" class="text-link" aria-pressed={skipped} onclick={() => toggle(true)}>
				{skipped ? 'Étape passée · Annuler' : 'Non concerné'}
			</button>
		{/if}
		{#if next}
			<a href="#etape-{next.number}" class="button primary ml-auto">Étape suivante <ArrowRight size={17} /></a>
		{:else if done === steps.length}
			<a href="/projets/" class="button primary ml-auto">Tous les projets <ArrowRight size={17} /></a>
		{:else}
			{@const unfinished = steps.find(s => !isComplete(s))}
			{#if unfinished && unfinished.id !== step.id}
				<a href="#etape-{unfinished.number}" class="button ml-auto"><ArrowLeft size={17} />Revoir l’étape {unfinished.number}</a>
			{/if}
		{/if}
	</div>
	{#if done === steps.length}
		<p class="success mt-5 rounded-xl p-4 font-bold" role="status">{completion}</p>
	{/if}
</article>

<style>
	article { overflow-wrap: anywhere; line-height: 1.72; color: var(--body); }
	.badge { font-size: 12px; letter-spacing: .07em; color: var(--accent-text); padding: 4px 10px; background: var(--tint); border-radius: 6px; }
	.parts { display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); gap: 10px; margin-top: 24px; }
	.part { position: relative; display: flex; flex-direction: column; align-items: center; border: 1px solid var(--line); background: var(--subtle); border-radius: 12px; padding: 14px 4px; }
	.part img { width: 94%; max-width: 120px; transition: transform .2s; }
	.part:hover { border-color: var(--accent); }
	.part:hover img { transform: scale(1.06); }
	.part strong { font-size: 14px; color: var(--ink); margin-top: 8px; }
	.part span { color: var(--muted); font-size: 12px; }
	.part :global(svg) { position: absolute; right: 6px; top: 6px; color: var(--accent-text); opacity: 0; }
	.part:hover :global(svg) { opacity: 1; }
	section { margin-top: 28px; }
	h3 { display: flex; gap: 9px; align-items: center; color: var(--ink); font-size: 19px; letter-spacing: -.025em; font-weight: 800; margin-bottom: 12px; }
	ul { list-style: disc; padding-left: 21px; }
	li + li { margin-top: 6px; }
	ol li { display: grid; grid-template-columns: 28px minmax(0,1fr); gap: 14px; }
	ol li + li { margin-top: 18px; }
	ol li > span { font: 600 13px/28px var(--font-mono); height: 28px; text-align: center; color: var(--accent-text); border-radius: 50%; background: var(--tint); }
	.equipment { border-block: 1px solid var(--line); padding-block: 22px; }
	.equipment :global(a) { display: inline-block; margin-top: 10px; font-size: 14px; }
	.success, .equipment, .notice, details { font-size: 15px; }
	.notice, section.success, details { border-radius: 12px; padding: 17px 21px; }
	.notice { margin-top: 18px; display: flex; align-items: flex-start; gap: 12px; }
	.notice :global(svg) { margin-top: 3px; }
	.success { background: #ecf8f1; color: #176145; }
	:global(.dark) .success { background: #153b2c; color: #b7efd2; }
	.success h3, .equipment h3 { font-size: 17px; margin-bottom: 8px; }
	.success h3 { color: inherit; }
	details { margin-top: 14px; background: var(--subtle); }
	summary { font-weight: 750; color: var(--ink); }
	.actions, .status { display: flex; gap: 16px; align-items: center; font-size: 14px; }
	.actions { border-top: 1px solid var(--line); margin-top: 28px; padding-top: 24px; flex-wrap: wrap; }
	.status { color: var(--ink); font-weight: 700; gap: 10px; min-height: 40px; }
	.status span { border: 1.5px solid var(--muted); border-radius: 5px; width: 20px; height: 20px; display: grid; place-items: center; }
	.status .checked { background: #167955; border-color: transparent; color: white; }
	@media (900px <= width < 1170px), (width < 760px) {
		.parts { grid-template-columns: repeat(3,minmax(0,1fr)); }
		.part img { max-width: 102px; }
	}
	@media (width < 600px) {
		article { font-size: 15px; }
		.parts { gap: 6px; }
		.part { padding: 8px 2px; }
		.part strong { font-size: 12px; }
		.part span { font-size: 10px; line-height: 1.3; }
		.notice, section.success, details { padding: 14px; }
		.actions .button { width: 100%; }
		ol li { gap: 9px; }
		ol li:has(:global(pre)) { display: block; }
		ol li:has(:global(pre)) > span { display: block; float: left; width: 28px; margin-right: 9px; }
	}
	@media print {
		.actions { display: none; }
		.part { display: flex; }
		.part :global(svg) { display: none; }
		.part, .success, li { break-inside: avoid; }
	}
</style>
