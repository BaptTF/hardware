<script lang="ts">
	import pvgisData from '../../../../projects/niveau-bassin/assets/terrain/pvgis-40.json';

	const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
	const monthly = pvgisData.outputs.monthly.fixed;
	const maxH = Math.max(...monthly.map((m) => m['H(i)_d']));
	const minH = Math.min(...monthly.map((m) => m['H(i)_d']));
	const avgH = pvgisData.outputs.totals.fixed['H(i)_d'];
	const fmt = (value: number) => value.toFixed(2).replace('.', ',');
</script>

<div class="chart">
	<div class="mb-3 flex flex-wrap items-start justify-between gap-2">
		<div>
			<h3>Ensoleillement au fil des mois</h3>
			<p class="meta">
				PVGIS-SARAH3 · 40° plein sud, sans ombre locale · Moyenne : {fmt(avgH)} kWh/m²/j.
			</p>
		</div>
		<span class="minimum">
			Min. déc. : {fmt(minH)} kWh/m²/j
		</span>
	</div>

	<div class="months">
		{#each monthly as m, idx (m.month)}
			{@const val = m['H(i)_d']}
			{@const pct = Math.round((val / (maxH + 0.4)) * 100)}
			<div class:low={val === minH}>
				<span class="font-mono">{fmt(val)}</span>
				<div class="track">
					<div
						class="bar"
						style="height: {pct}%"
						title="{MONTHS[idx]} : {fmt(val)} kWh/m²/j (prod. {fmt(m.E_d)} kWh/j pour 1 kWc)"
					></div>
				</div>
				<span>{MONTHS[idx]}</span>
			</div>
		{/each}
	</div>

	<p class="mt-4 meta">
		Le panneau envisagé fait 5 W. Vérifie la production réelle sous les arbres et prévois une coupure thermique : <strong>ne jamais charger une batterie Li-ion sous 0 °C</strong>.
	</p>
</div>

<style>
	.chart { padding-top: 20px; border-top: 1px solid var(--line); }
	.minimum { background: var(--tint); border-radius: 8px; padding: 6px 10px; font-size: 13px; }
	.low, .minimum { font-weight: 750; color: var(--accent-text); }
	.months { display: grid; grid-template-columns: repeat(12, 1fr); gap: clamp(2px, 1vw, 12px); text-align: center; font-size: clamp(10px, 1.4vw, 13px); font-weight: 600; }
	.track { margin: 6px auto; display: flex; align-items: flex-end; height: 144px; max-width: 50px; background: var(--subtle); border-radius: 5px; }
	.bar { width: 100%; border-radius: 5px; background: var(--body); }
	.low .bar { background: var(--accent); }
	@media (width < 540px) { .months { grid-template-columns: repeat(6, 1fr); row-gap: 14px; font-size: 12px; } .track { height: 90px; max-width: 65%; } }
</style>
