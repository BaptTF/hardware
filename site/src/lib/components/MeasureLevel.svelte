<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	let depth = $state<number | undefined>(160);
	let distance = $state<number | undefined>(110);
	const level = $derived(depth && distance && depth <= 450 && distance >= 3 && distance <= depth ? depth - distance : null);
	const y = $derived(level !== null && depth ? 196 - 158 * level / depth : 196);
</script>

<figure class="dotted">
	<svg viewBox="0 0 420 235" role="img" aria-label={t('Coupe du bassin : la hauteur d’eau est la distance au fond moins la distance à la surface', 'Pond cross-section: water depth is the distance to the bottom minus the distance to the surface')}>
		<path d="M64 60V202H356V60" fill="none" stroke="#a6a8a9" stroke-linejoin="round" stroke-width="12"/>
		<path d="M92 56V17H206V29" fill="none" stroke="#696f75" stroke-width="6"/>
		<rect x="190" y="21" width="32" height="17" rx="4" fill="#303339"/>
		<path d="M192 38H220" stroke="#f35620" stroke-width="4"/>
		{#if level !== null}
			<rect x="70" y={y} width="280" height={196-y} fill="#60c3e5" opacity=".55"/>
			<path d="M70 {y}H350" stroke="#0284b6" stroke-width="2"/>
			<path d="M206 40V{y}" stroke="#ee561d" stroke-width="2.5" stroke-dasharray="5 4"/>
			<path d="M253 {y}V196m-6 0h12M247 {y}h12" fill="none" stroke="currentColor" stroke-width="2"/>
			<text x="216" y={Math.max(55,(y+38)/2+4)}>{distance} cm</text>
			<text x="263" y={Math.max(83,(196+y)/2+4)}>{level.toLocaleString(t('fr-FR', 'en-GB'))} cm</text>
		{/if}
		<text x="232" y="29">A02YYUW</text>
		<path d="M38 38V196M31 38H45M31 196H45" stroke="currentColor" stroke-width="1.7" />
		<text transform="translate(27 118) rotate(-90)" text-anchor="middle">{depth ?? '—'} cm</text>
		<text x="209" y="226" text-anchor="middle">{t('Fond de référence', 'Reference bottom')}</text>
	</svg>
	<div class="space-y-3">
		<p class="label-mono">{t('Simulation · en cm', 'Simulation · cm')}</p>
		<label>{t('Capteur → fond', 'Sensor → bottom')}<input type="number" min="3" max="450" step="any" bind:value={depth} /></label>
		<label>{t('Capteur → surface', 'Sensor → surface')}<input type="number" min="3" max={depth} step="any" bind:value={distance} /></label>
		<div aria-live="polite">
			{#if level !== null}
				{t('Hauteur d’eau :', 'Water level:')} <strong>{level.toLocaleString(t('fr-FR', 'en-GB'))} cm</strong>
			{:else}
				{t('Vérifie les distances : 3 à 450 cm, surface au-dessus du fond.', 'Check the distances: 3–450 cm, with the surface above the bottom.')}
			{/if}
		</div>
	</div>
</figure>

<style>
	figure { margin-top: 22px; display: grid; grid-template-columns: 1.4fr 1fr; align-items: center; gap: 20px; padding: 20px; border: 1px solid var(--line); border-radius: 12px; font-size: 14px; color: var(--ink); }
	svg { width: 100%; fill: currentColor; font: 600 15px var(--font-mono); }
	label { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
	input { font: 600 15px var(--font-mono); width: 85px; padding: 8px; background: var(--surface); border-radius: 7px; border: 1px solid var(--line); }
	strong { color: var(--accent-text); font-size: 18px; }
	@media (width < 720px), (900px < width < 1100px) { figure { grid-template-columns: 1fr; padding: 12px; } }
</style>
