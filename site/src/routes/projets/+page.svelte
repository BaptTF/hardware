<script lang="ts">
	import { language, t } from '$lib/stores/language.svelte';
	import { ArrowRight, Wrench } from '@lucide/svelte';
	import { BASSIN_BOM as BASSIN_BOMByLanguage, BASSIN_TUTORIAL_B as BASSIN_TUTORIALByLanguage, MULTICAPTEUR_TUTORIAL as MULTICAPTEUR_TUTORIALByLanguage, PROJECTS as PROJECTSByLanguage, TOOLING_ITEMS as TOOLING_ITEMSByLanguage, type ProjectStatus } from '$lib/data/projects';
	import { materials, isComplete } from '$lib/data/guide';
	import { MATERIEL as MATERIELByLanguage } from '$lib/somfy/installation';
	import { ETAPES as ETAPESByLanguage } from '$lib/somfy/tutoriel';
	import { checklist } from '$lib/stores/checklist.svelte';

	const BASSIN_BOM = $derived(BASSIN_BOMByLanguage[language.current]);
	const BASSIN_TUTORIAL = $derived(BASSIN_TUTORIALByLanguage[language.current]);
	const MULTICAPTEUR_TUTORIAL = $derived(MULTICAPTEUR_TUTORIALByLanguage[language.current]);
	const PROJECTS = $derived(PROJECTSByLanguage[language.current]);
	const TOOLING_ITEMS = $derived(TOOLING_ITEMSByLanguage[language.current]);
	const MATERIEL = $derived(MATERIELByLanguage[language.current]);
	const ETAPES = $derived(ETAPESByLanguage[language.current]);

	const statuses: Record<ProjectStatus, string> = $derived({
		idea: t('Étude', 'Research'), design: t('Conception', 'Design'), prototype: 'Prototype', deployed: t('Déployé', 'Deployed'), archived: t('Archivé', 'Archived')
	});
	const tools = $derived(TOOLING_ITEMS.filter(item => item.category === 'essential' || item.category === 'iron60'));
	const guides = $derived({
		'multicapteur-esp32': { image: '/multicapteur.webp', items: materials(language.current), steps: MULTICAPTEUR_TUTORIAL },
		'niveau-bassin': { image: '/bassin.webp', items: BASSIN_BOM.filter(item => item.qtyByScenario.B), steps: BASSIN_TUTORIAL },
		'volets-somfy': { image: '/somfy.svg', items: MATERIEL, steps: ETAPES }
	});
</script>

<svelte:head>
	<title>{t('Tous les projets — Hardware Journey', 'All projects — Hardware Journey')}</title>
	<meta name="description" content={t('Guides de montage, câblage et matériel pour le multicapteur ESP32, la station LoRa du bassin et les volets Somfy RTS.', 'Build guides, wiring and parts for the ESP32 multisensor, LoRa pond station and Somfy RTS shutters.')} />
</svelte:head>

<h1 class="title">{t('Tous les projets', 'All projects')}</h1>
<div class="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
	{#each PROJECTS as project}
		{@const { image, items, steps } = guides[project.slug]}
		{@const done = steps.filter(isComplete).length}
		<article class="panel flex flex-col overflow-hidden">
			<a class="dotted" href="{project.href}/" aria-label={project.title}>
				<img class="h-56 w-full object-contain" src={image} alt="" />
			</a>
			<div class="flex flex-1 flex-col gap-4 p-6">
				<span class="label-mono text-[var(--accent-text)]">{statuses[project.status]}</span>
				<h2 class="text-xl leading-tight font-extrabold tracking-tight"><a href="{project.href}/">{project.title}</a></h2>
				<p class="flex-1 text-[15px] leading-relaxed text-[var(--body)]">{project.description}</p>
				<div class="text-sm font-semibold">{project.budgetSummary}</div>
				<div class="flex flex-wrap gap-3">
					<a class="button primary" href="{project.href}/#tutoriel">{project.slug === 'niveau-bassin' ? t('Plan de montage', 'Assembly plan') : t('Tutoriel', 'Tutorial')} · {done}/{steps.length} <ArrowRight size={16} /></a>
					<a class="button" href="{project.href}/#achats">{t('Matériel ·', 'Parts ·')} {checklist.countChecked(items.map(i => i.id))}/{items.length}</a>
					{#if project.slug === 'niveau-bassin'}<a class="button" href="{project.href}/#montage">{t('Station 3D', '3D station')}</a>{/if}
					{#if project.slug === 'volets-somfy'}<a class="button" href="{project.href}/#installation">Installation</a>{/if}
				</div>
			</div>
		</article>
	{/each}
</div>
<a href="/outillage/" class="panel mt-6 flex items-center gap-5 p-6 hover:border-[var(--accent)]">
	<Wrench size={24} />
	<div class="flex-1">
		<h2 class="font-bold">{t('Outillage et atelier de soudure', 'Tools and soldering workshop')}</h2>
		<p class="mt-1 text-sm text-[var(--body)]">{t('Le Square à Montréal et comparatif des kits ·', 'Le Square in Montréal and kit comparison ·')} {checklist.countChecked(tools.map(t => t.id))}/{tools.length} {t('outils du kit essentiel', 'tools in the essentials kit')}</p>
	</div>
	<ArrowRight size={20} />
</a>
