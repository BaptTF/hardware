<script lang="ts">
	import { eur, language, t } from '$lib/stores/language.svelte';
	import { ArrowRight, Check } from '@lucide/svelte';
	import { BASSIN_SCENARIOS, computeBassinScenarioTotal } from '$lib/data/projects';
	import { rejected, solutions, type Version } from '$lib/data/solutions';
	import { stationImage } from '$lib/data/stationImage';

	let { version, choose, compare }: { version: Version; choose: (id: Version) => void; compare: () => void } = $props();
	const scenarios = $derived(BASSIN_SCENARIOS[language.current]);
	const active = $derived(scenarios.find(s => s.id === version)!);
</script>

<section class="panel sheet">
	<h2 class="title">{t('Quelle version construire ?', 'Which version should you build?')}</h2>
	<p class="lead">{t('Quatre versions, la même radio et le même récepteur. Pour un bassin vidé l’hiver et entretenu deux fois par an, la sonde immergée sur piles est la plus simple à poser. Ton choix adapte le tutoriel, les pièces, la 3D et les programmes.', 'Four versions, with the same radio and receiver. For a pond drained in winter and serviced twice a year, the battery-powered submerged probe is the simplest to install. Your choice adapts the tutorial, parts, 3D view and programs.')}</p>
	<div class="cards">
		{#each solutions[language.current] as solution}
			{@const scenario = scenarios.find(s => s.id === solution.id)!}
			{@const selected = solution.id === version}
			<article class:selected>
				<img src={stationImage(solution.image)} width="1950" height="1300" alt="" loading="lazy" />
				<h3>{scenario.name}{#if solution.id === 'B'} <span class="badge">{t('Conseillée', 'Recommended')}</span>{/if}</h3>
				<p class="pick"><strong>{t('Choisis-la si', 'Pick it if')}</strong> {solution.pick.charAt(0).toLowerCase() + solution.pick.slice(1)}</p>
				<p class="total"><span>{t('Pièces chiffrées', 'Priced parts')}</span>{eur(computeBassinScenarioTotal(solution.id))}</p>
				<dl>
					{#each solution.rows as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
				</dl>
				<button type="button" class="button" class:primary={!selected} aria-pressed={selected} onclick={() => choose(solution.id)}>
					{#if selected}<Check size={16} />{t('Ta version', 'Your version')}{:else}{t('Choisir', 'Choose')}{/if}
				</button>
			</article>
		{/each}
	</div>
	<p class="meta mt-3">{t('Autonomies calculées pour 40 µA de veille, avec 35 % de réserve. À mesurer sur le prototype : rien n’a encore été testé sur du vrai matériel.', 'Runtimes calculated for a 40 µA sleep current with 35% reserve. Measure them on the prototype: nothing has been tested on real hardware yet.')}</p>
	<div class="summary">
		<strong>{active.name}</strong>
		<div class="mt-3 grid gap-5 sm:grid-cols-2">
			{#each [active.pros, active.cons] as group, i}
				<div>
					<strong>{i === 0 ? t('Points forts', 'Strengths') : t('Contraintes', 'Constraints')}</strong>
					<ul class="mt-2 list-disc space-y-2 pl-5 text-[15px]">{#each group as line}<li>{line}</li>{/each}</ul>
				</div>
			{/each}
		</div>
		<div class="links">
			<a class="button primary" href="#etape-1">{t('Suivre le tutoriel', 'Follow the tutorial')} <ArrowRight size={16} /></a>
			<a class="text-link" href="#montage">{t('Voir en 3D', 'View in 3D')}</a>
			<a class="text-link" href="#comparatifs">{t('Calculer l’autonomie', 'Calculate runtime')}</a>
		</div>
	</div>
	<details>
		<summary>{t('Ce que j’ai écarté, et pourquoi', 'What was ruled out, and why')}</summary>
		{#each rejected[language.current] as [group, options]}
			<h4>{group}</h4>
			{#each options as [name, reason]}
				<div class="row grid gap-1 sm:grid-cols-[230px_1fr]"><strong>{name}</strong><span>{reason}</span></div>
			{/each}
		{/each}
		<p class="mt-3"><button type="button" class="text-link" onclick={compare}>{t('Voir les pièces de l’ancienne étude JSN-SR04T', 'View the parts from the earlier JSN-SR04T study')}</button> · <a class="text-link" href="#terrain">{t('Comparer les technologies radio', 'Compare radio technologies')}</a></p>
	</details>
</section>

<style>
	.cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 22px; }
	article { display: grid; grid-template-rows: subgrid; grid-row: span 6; gap: 10px; padding: 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); }
	.selected { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
	img { width: 100%; height: auto; border-radius: 9px; background: var(--subtle); }
	h3 { font-size: 16px; line-height: 1.3; }
	h4 { margin-top: 16px; font-weight: 800; color: var(--ink); }
	.badge { display: inline-block; font: 650 11px var(--font-mono); color: var(--accent-text); background: var(--tint); border-radius: 5px; padding: 3px 7px; vertical-align: 1px; }
	.pick { font-size: 14px; line-height: 1.5; }
	.total { font: 750 20px var(--font-mono); color: var(--ink); }
	.total span, dt { display: block; font: 600 12px/1.5 var(--font-sans); color: var(--muted); }
	dl { display: grid; align-content: start; gap: 9px; font-size: 14px; line-height: 1.4; }
	article .button { justify-content: center; width: 100%; }
	[aria-pressed=true] { color: var(--accent-text); border-color: var(--accent); background: var(--tint); }
	.links { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 18px; }
	details { margin-top: 18px; }
	summary { cursor: pointer; font-weight: 800; }
	@media (width < 1100px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	@media (width < 600px) { .cards { grid-template-columns: 1fr; } }
</style>
