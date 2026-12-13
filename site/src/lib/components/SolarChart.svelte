<script lang="ts">
	import pvgisData from '../../../../projects/niveau-bassin/assets/terrain/pvgis-40.json';

	const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
	const monthly = pvgisData.outputs.monthly.fixed;
	const maxH = Math.max(...monthly.map((m) => m['H(i)_d']));
	const minH = Math.min(...monthly.map((m) => m['H(i)_d']));
	const avgH = pvgisData.outputs.totals.fixed['H(i)_d'];
</script>

<div class="rounded-xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
	<div class="mb-3 flex flex-wrap items-start justify-between gap-2">
		<div>
			<h3 class="text-sm font-semibold text-stone-900 dark:text-slate-100">
				Ensoleillement PVGIS-SARAH3 (panneau 40° plein sud, hors ombre locale)
			</h3>
			<p class="text-xs text-stone-500 dark:text-slate-400">
				Irradiation quotidienne moyenne <code class="font-mono">H(i)_d</code> en kWh/m²/j · Moyenne annuelle : {avgH.toFixed(2)} kWh/m²/j.
			</p>
		</div>
		<span class="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
			Min. déc. : {minH.toFixed(2)} kWh/m²/j
		</span>
	</div>

	<div class="grid grid-cols-12 items-end gap-1.5 pt-4 sm:gap-2">
		{#each monthly as m, idx (m.month)}
			{@const val = m['H(i)_d']}
			{@const pct = Math.round((val / (maxH + 0.4)) * 100)}
			{@const isMin = val === minH}
			{@const isMax = val === maxH}
			<div class="flex flex-col items-center gap-1">
				<span class="font-mono text-[10px] {isMin ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-stone-500 dark:text-slate-400'}">
					{val.toFixed(1)}
				</span>
				<div class="flex h-32 w-full items-end rounded-md bg-stone-100 p-0.5 dark:bg-slate-800/80">
					<div
						class="w-full rounded-sm transition-all {isMin
							? 'bg-amber-500'
							: isMax
								? 'bg-sky-500'
								: 'bg-sky-500/70 dark:bg-sky-400/70'}"
						style="height: {pct}%"
						title="{MONTHS[idx]} : {val.toFixed(2)} kWh/m²/j (prod. {m.E_d.toFixed(2)} kWh/j pour 1 kWc)"
					></div>
				</div>
				<span class="text-[10px] font-medium text-stone-600 dark:text-slate-400">{MONTHS[idx]}</span>
			</div>
		{/each}
	</div>

	<p class="mt-3 text-xs text-stone-600 dark:text-slate-400">
		Le panneau envisagé fait 5 W. Vérifie la production réelle sous les arbres et prévois une coupure thermique : <strong>ne jamais charger une batterie Li-ion sous 0 °C</strong>.
	</p>
</div>
