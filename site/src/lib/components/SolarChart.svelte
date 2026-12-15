<script lang="ts">
	import { decimal, t } from '$lib/stores/language.svelte';
	import pvgisData from '../../../../projects/niveau-bassin/assets/terrain/pvgis-40.json';

	const MONTHS = $derived(['Jan', t('Fév', 'Feb'), 'Mar', t('Avr', 'Apr'), t('Mai', 'May'), t('Juin', 'Jun'), t('Juil', 'Jul'), t('Août', 'Aug'), 'Sep', 'Oct', 'Nov', t('Déc', 'Dec')]);
	const monthly = pvgisData.outputs.monthly.fixed;
	const maxH = Math.max(...monthly.map((m) => m['H(i)_d']));
	const minH = Math.min(...monthly.map((m) => m['H(i)_d']));
	const avgH = pvgisData.outputs.totals.fixed['H(i)_d'];
	const fmt = (value: number) => decimal(value, 2);
</script>

<div class="chart">
	<div class="mb-3 flex flex-wrap items-start justify-between gap-2">
		<div>
			<h3>{t('Ensoleillement au fil des mois', 'Sunlight by month')}</h3>
			<p class="meta">
				{t('PVGIS-SARAH3 · 40° plein sud, sans ombre locale · Moyenne :', 'PVGIS-SARAH3 · 40° due south, no local shading · Average:')} {fmt(avgH)} {t('kWh/m²/j.', 'kWh/m²/day.')}
			</p>
		</div>
		<span class="minimum">
			{t('Min. déc. :', 'Dec. minimum:')} {fmt(minH)} {t('kWh/m²/j', 'kWh/m²/day')}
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
						title="{MONTHS[idx]} : {fmt(val)} {t('kWh/m²/j (prod.', 'kWh/m²/day (yield:')} {fmt(m.E_d)} {t('kWh/j pour 1 kWc)', 'kWh/day for 1 kWp)')}"
					></div>
				</div>
				<span>{MONTHS[idx]}</span>
			</div>
		{/each}
	</div>

	<p class="mt-4 meta">
		{t('Le panneau envisagé fait 5 W. Vérifie la production réelle sous les arbres et prévois une coupure thermique :', 'The proposed panel is rated at 5 W. Check actual output under the trees and provide a temperature cutoff:')} <strong>{t('ne jamais charger une batterie Li-ion sous 0 °C', 'never charge a Li-ion battery below 0 °C')}</strong>.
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
