<script lang="ts">
	import {
		BASSIN_BOM,
		BASSIN_TUTORIAL,
		MULTICAPTEUR_BOM,
		MULTICAPTEUR_TUTORIAL,
		PROJECTS,
		TOOLING_ITEMS,
		type ProjectStatus
	} from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';

	const STATUS_STYLES: Record<ProjectStatus, { label: string; cls: string }> = {
		idea: {
			label: 'Étude',
			cls: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
		},
		design: {
			label: 'Design prêt',
			cls: 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300'
		},
		prototype: {
			label: 'Prototype',
			cls: 'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-300'
		},
		deployed: {
			label: 'Déployé',
			cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
		},
		archived: {
			label: 'Archivé',
			cls: 'border-stone-300 bg-stone-100 text-stone-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
		}
	};

	const mcBomIds = MULTICAPTEUR_BOM.filter((i) => i.category === 'base').map((i) => i.id);
	const mcStepIds = MULTICAPTEUR_TUTORIAL.map((s) => s.id);
	const nbBomIds = BASSIN_BOM.filter((i) => i.qtyByScenario.C).map((i) => i.id);
	const nbStepIds = BASSIN_TUTORIAL.map((s) => s.id);
	const toolIds = TOOLING_ITEMS.filter((t) => t.category === 'essential' || t.category === 'iron60').map((t) => t.id);

	function progressFor(slug: string) {
		if (slug === 'multicapteur-esp32') {
			return {
				bomDone: checklist.countChecked(mcBomIds),
				bomTotal: mcBomIds.length,
				stepDone: checklist.countChecked(mcStepIds),
				stepTotal: mcStepIds.length
			};
		}
		return {
			bomDone: checklist.countChecked(nbBomIds),
			bomTotal: nbBomIds.length,
			stepDone: checklist.countChecked(nbStepIds),
			stepTotal: nbStepIds.length
		};
	}

	const toolDone = $derived(checklist.countChecked(toolIds));
</script>

<svelte:head>
	<title>Hardware Journey — Projets & Guides DIY</title>
</svelte:head>

<div class="space-y-8">
	<section class="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="max-w-2xl space-y-2">
				<span class="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
					Documentation & guides de montage
				</span>
				<h1 class="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
					Hardware Journey
				</h1>
				<p class="text-sm leading-relaxed text-stone-600 dark:text-slate-300">
					Centralisation des listes d’achats, schémas de câblage, firmwares ESPHome, études terrain et tutoriels pas-à-pas pour construire et déployer chaque appareil.
				</p>
			</div>
			<div class="flex flex-wrap gap-2">
				<a
					href="/outillage"
					class="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
				>
					Comparatif outillage ({toolDone}/{toolIds.length}) →
				</a>
			</div>
		</div>
	</section>

	<section class="grid gap-5 md:grid-cols-2">
		{#each PROJECTS as project (project.slug)}
			{@const st = STATUS_STYLES[project.status]}
			{@const prog = progressFor(project.slug)}
			<article class="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/50">
				<div class="space-y-4">
					<div class="flex items-start justify-between gap-3">
						<div>
							<h2 class="text-lg font-bold text-stone-900 dark:text-white">
								<a href={project.href} class="hover:text-sky-600 dark:hover:text-sky-400">
									{project.title}
								</a>
							</h2>
							<p class="mt-0.5 font-mono text-xs text-stone-500 dark:text-slate-400">{project.platform}</p>
						</div>
						<span class="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold {st.cls}">
							{st.label}
						</span>
					</div>

					<p class="text-sm leading-relaxed text-stone-600 dark:text-slate-300">
						{project.description}
					</p>

					<dl class="grid grid-cols-2 gap-2 rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
						<div>
							<dt class="text-stone-500 dark:text-slate-400">Intégration</dt>
							<dd class="mt-0.5 font-medium text-stone-800 dark:text-slate-200">{project.integration}</dd>
						</div>
						<div>
							<dt class="text-stone-500 dark:text-slate-400">Budget estimé</dt>
							<dd class="mt-0.5 font-medium text-stone-800 dark:text-slate-200">{project.budgetSummary}</dd>
						</div>
					</dl>

					<ul class="space-y-1.5 text-xs text-stone-600 dark:text-slate-300">
						{#each project.highlights as hl}
							<li class="flex items-start gap-2">
								<span class="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500"></span>
								<span>{hl}</span>
							</li>
						{/each}
					</ul>
				</div>

				<div class="mt-6 space-y-3 border-t border-stone-100 pt-4 dark:border-slate-800">
					<div class="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
						<span>Achats cochés : <strong class="font-mono text-stone-800 dark:text-slate-200">{prog.bomDone}/{prog.bomTotal}</strong></span>
						<span>Étapes tuto : <strong class="font-mono text-stone-800 dark:text-slate-200">{prog.stepDone}/{prog.stepTotal}</strong></span>
					</div>
					<div class="flex flex-wrap gap-2">
						<a
							href={project.href}
							class="flex-1 rounded-xl bg-stone-900 px-4 py-2 text-center text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
						>
							Ouvrir le guide complet →
						</a>
						<a
							href="{project.href}#achats"
							class="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
						>
							Liste d’achats
						</a>
						<a
							href="{project.href}#tutoriel"
							class="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
						>
							Tuto
						</a>
					</div>
				</div>
			</article>
		{/each}
	</section>

	<section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h2 class="text-base font-bold text-stone-900 dark:text-white">Outillage soudure & atelier Fab Lab</h2>
				<p class="mt-1 text-xs text-stone-600 dark:text-slate-400">
					Comparatif AliExpress (~50,53 $ CA panier réel Choice) vs Amazon.ca (~79,44 $ CA HT) pour le kit 60 W ou Pinecil V2, plus l’option gratuite Fab Lab BAnQ (Montréal).
				</p>
			</div>
			<a
				href="/outillage"
				class="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
			>
				Voir le comparatif outillage →
			</a>
		</div>
	</section>
</div>
