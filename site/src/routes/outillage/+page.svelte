<script lang="ts">
	import { TOOLING_ITEMS } from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';

	let ironChoice = $state<'iron60' | 'pinecil'>('iron60');
	let includeOptions = $state(false);
	let showQcTax = $state(true);

	const QC_TAX = 1.14975;

	const visibleItems = $derived(
		TOOLING_ITEMS.filter((item) => {
			if (item.category === 'iron60') return ironChoice === 'iron60';
			if (item.category === 'pinecil') return ironChoice === 'pinecil';
			if (item.category === 'option') return includeOptions;
			return true;
		})
	);

	const aliTotal = $derived(visibleItems.reduce((sum, i) => sum + i.aliPrice, 0));
	const amzSubtotal = $derived(visibleItems.reduce((sum, i) => sum + i.amzPrice + (i.amzShipping ?? 0), 0));
	const amzDisplay = $derived(showQcTax ? amzSubtotal * QC_TAX : amzSubtotal);
	const checkedCount = $derived(checklist.countChecked(visibleItems.map((i) => i.id)));

	function fmtCad(n: number): string {
		return `${n.toFixed(2).replace('.', ',')} $ CA`;
	}
</script>

<svelte:head>
	<title>Outillage & Atelier — Hardware Journey</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<a href="/projets/" class="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400">← Retour aux projets</a>
			<h1 class="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
				Outillage de soudure & Atelier
			</h1>
			<p class="mt-1 text-sm text-stone-600 dark:text-slate-400">
				Comparatif AliExpress (vrais prix panier Choice port gratuit, hors Welcome Deal) vs Amazon.ca (livraison rapide) en dollars canadiens.
			</p>
		</div>
	</div>

	<!-- Interactive selector & totals -->
	<div class="grid gap-4 lg:grid-cols-3">
		<div class="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-semibold text-stone-900 dark:text-white">Configurer ton kit</h2>
			<div class="mt-3 flex flex-wrap gap-2">
				<button
					type="button"
					onclick={() => (ironChoice = 'iron60')}
					class="rounded-xl border px-3.5 py-2 text-xs font-semibold transition {ironChoice === 'iron60'
						? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
						: 'border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'}"
				>
					Kit essentiel — Fer 60 W
				</button>
				<button
					type="button"
					onclick={() => (ironChoice = 'pinecil')}
					class="rounded-xl border px-3.5 py-2 text-xs font-semibold transition {ironChoice === 'pinecil'
						? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
						: 'border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'}"
				>
					Kit confort — Pinecil V2 + 65 W
				</button>
			</div>

			<div class="mt-4 flex flex-wrap items-center gap-4 text-xs">
				<label class="flex cursor-pointer items-center gap-2">
					<input type="checkbox" bind:checked={includeOptions} class="h-4 w-4 rounded accent-sky-500" />
					<span>Inclure les options (tresse, gaine thermo, lunettes 3M, support/laiton)</span>
				</label>
				<label class="flex cursor-pointer items-center gap-2">
					<input type="checkbox" bind:checked={showQcTax} class="h-4 w-4 rounded accent-sky-500" />
					<span>Afficher Amazon.ca TTC Québec (+14,975 %)</span>
				</label>
			</div>

			<div class="mt-4 grid gap-3 sm:grid-cols-2">
				<div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
					<div class="text-xs font-medium text-emerald-800 dark:text-emerald-300">AliExpress (hors taxes)</div>
					<div class="mt-1 font-mono text-xl font-bold text-emerald-900 dark:text-emerald-200">{fmtCad(aliTotal)}</div>
					<div class="mt-1 text-[11px] text-emerald-700/90 dark:text-emerald-300/80">
						~{(amzSubtotal / aliTotal).toFixed(1)}× moins cher qu’Amazon.ca · délai ~1–2 semaines
					</div>
				</div>
				<div class="rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/70">
					<div class="text-xs font-medium text-stone-600 dark:text-slate-300">
						Amazon.ca ({showQcTax ? 'TTC Québec estimé' : 'hors taxes'})
					</div>
					<div class="mt-1 font-mono text-xl font-bold text-stone-900 dark:text-white">{fmtCad(amzDisplay)}</div>
					<div class="mt-1 text-[11px] text-stone-500 dark:text-slate-400">
						Pertinent surtout en cas de besoin urgent · retrait casier gratuit dès 35 $
					</div>
				</div>
			</div>
		</div>

		<div class="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 dark:border-sky-500/30 dark:bg-sky-500/10">
			<span class="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
				Atelier du multicapteur
			</span>
			<h2 class="mt-2 text-base font-bold text-stone-900 dark:text-white">Le Square — BAnQ (Montréal)</h2>
			<p class="mt-1.5 text-xs leading-relaxed text-stone-700 dark:text-slate-300">
				Poste de soudure, étain et multimètre disponibles sur place. Pas besoin d’acheter un kit pour souder les barrettes.
			</p>
			<ul class="mt-3 space-y-1.5 text-xs text-stone-700 dark:text-slate-300">
				<li class="flex items-start gap-2">
					<span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500"></span>
					<span>Réserve un créneau avant de venir. <a class="font-semibold underline" href="https://square.banq.qc.ca/faq">FAQ du Square</a></span>
				</li>
				<li class="flex items-start gap-2">
					<span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500"></span>
					<span>Apporte tes modules, les barrettes et la plaque d’essai. Pour imprimer le boîtier sur la Bambu A1 mini, apporte aussi ton filament.</span>
				</li>
			</ul>
		</div>
	</div>

	<!-- Checklist comparison table -->
	<section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
			<div>
				<h2 class="text-base font-bold text-stone-900 dark:text-white">
					Liste interactive ({checkedCount}/{visibleItems.length} cochés)
				</h2>
				<p class="text-xs text-stone-500 dark:text-slate-400">
					Le fer 60 W suffit pour souder des barrettes de broches sur capteurs. Le Pinecil V2 apporte chauffe rapide USB-C PD et régulation précise.
				</p>
			</div>
			{#if checkedCount > 0}
				<button
					type="button"
					onclick={() => checklist.resetKeys(TOOLING_ITEMS.map((i) => i.id))}
					class="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
				>
					Réinitialiser
				</button>
			{/if}
		</div>

		<div class="overflow-x-auto">
			<table class="w-full min-w-[680px] border-collapse text-left text-xs">
				<thead>
					<tr class="border-b border-stone-200 text-stone-500 dark:border-slate-800 dark:text-slate-400">
						<th class="w-10 py-2.5 pr-2">Fait</th>
						<th class="py-2.5 pr-3">Outil</th>
						<th class="py-2.5 pr-3">AliExpress</th>
						<th class="py-2.5 pr-3">Amazon.ca (HT)</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100 dark:divide-slate-800/80">
					{#each visibleItems as item (item.id)}
						{@const done = checklist.isChecked(item.id)}
						<tr class={done ? 'bg-emerald-50/40 dark:bg-emerald-500/5' : ''}>
							<td class="py-3 pr-2 align-top">
								<input
									type="checkbox"
									checked={done}
									onchange={() => checklist.toggle(item.id)}
									aria-label={item.name}
									class="mt-0.5 h-4 w-4 cursor-pointer rounded accent-emerald-600"
								/>
							</td>
							<td class="py-3 pr-3 align-top">
								<div class="font-semibold {done ? 'line-through opacity-60' : 'text-stone-900 dark:text-slate-100'}">
									{item.name}
									{#if item.category === 'option'}
										<span class="ml-1.5 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600 dark:bg-slate-800 dark:text-slate-400">
											Option
										</span>
									{/if}
								</div>
								{#if item.notes}
									<p class="mt-0.5 text-[11px] text-stone-500 dark:text-slate-400">{item.notes}</p>
								{/if}
							</td>
							<td class="py-3 pr-3 align-top">
								<a
									href={item.aliUrl}
									target="_blank"
									rel="noreferrer"
									class="font-medium text-sky-600 hover:underline dark:text-sky-400"
								>
									{item.aliName} ↗
								</a>
								<div class="mt-0.5 font-mono font-semibold text-emerald-700 dark:text-emerald-400">
									{fmtCad(item.aliPrice)}
								</div>
							</td>
							<td class="py-3 pr-3 align-top">
								<a
									href={item.amzUrl}
									target="_blank"
									rel="noreferrer"
									class="font-medium text-sky-600 hover:underline dark:text-sky-400"
								>
									{item.amzName} ↗
								</a>
								<div class="mt-0.5 font-mono text-stone-700 dark:text-slate-300">
									{fmtCad(item.amzPrice)}
									{#if item.amzShipping}
										<span class="text-[11px] text-stone-500"> (+{fmtCad(item.amzShipping)} port)</span>
									{/if}
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>
