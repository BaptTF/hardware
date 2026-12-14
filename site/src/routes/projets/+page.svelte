<script lang="ts">
	import { ArrowRight, Wrench } from '@lucide/svelte';
	import { BASSIN_BOM, BASSIN_TUTORIAL, MULTICAPTEUR_TUTORIAL, PROJECTS, TOOLING_ITEMS, type ProjectStatus } from '$lib/data/projects';
	import { materials, isComplete } from '$lib/data/guide';
	import { MATERIEL } from '$lib/somfy/installation';
	import { ETAPES } from '$lib/somfy/tutoriel';
	import { checklist } from '$lib/stores/checklist.svelte';

	const statuses: Record<ProjectStatus, string> = {
		idea: 'Étude', design: 'Conception', prototype: 'Prototype', deployed: 'Déployé', archived: 'Archivé'
	};
	const tools = TOOLING_ITEMS.filter(item => item.category === 'essential' || item.category === 'iron60');
	const guides = $derived({
		'multicapteur-esp32': { image: '/multicapteur.webp', items: materials(), steps: MULTICAPTEUR_TUTORIAL },
		'niveau-bassin': { image: '/bassin.webp', items: BASSIN_BOM.filter(item => item.qtyByScenario.A2), steps: BASSIN_TUTORIAL },
		'volets-somfy': { image: '/somfy.svg', items: MATERIEL, steps: ETAPES }
	});
</script>

<svelte:head>
	<title>Tous les projets — Hardware Journey</title>
</svelte:head>

<h1 class="title">Tous les projets</h1>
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
					<a class="button primary" href="{project.href}/#tutoriel">{project.slug === 'niveau-bassin' ? 'Plan de montage' : 'Tutoriel'} · {done}/{steps.length} <ArrowRight size={16} /></a>
					<a class="button" href="{project.href}/#achats">Matériel · {checklist.countChecked(items.map(i => i.id))}/{items.length}</a>
					{#if project.slug === 'niveau-bassin'}<a class="button" href="{project.href}/#montage">Station 3D</a>{/if}
					{#if project.slug === 'volets-somfy'}<a class="button" href="{project.href}/#installation">Installation</a>{/if}
				</div>
			</div>
		</article>
	{/each}
</div>
<a href="/outillage/" class="panel mt-6 flex items-center gap-5 p-6 hover:border-[var(--accent)]">
	<Wrench size={24} />
	<div class="flex-1">
		<h2 class="font-bold">Outillage et atelier de soudure</h2>
		<p class="mt-1 text-sm text-[var(--body)]">Le Square à Montréal et comparatif des kits · {checklist.countChecked(tools.map(t => t.id))}/{tools.length} outils du kit essentiel</p>
	</div>
	<ArrowRight size={20} />
</a>
