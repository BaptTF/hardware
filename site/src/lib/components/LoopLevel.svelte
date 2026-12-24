<script lang="ts">
	import { decimal, t } from '$lib/stores/language.svelte';

	// Heights in cm above the bottom, estimated from the photos.
	const probe = 26, overflow = 95, drained = 11;
	let water = $state(60);
	const above = $derived(Math.max(0, water - probe));
	const current = $derived(4 + above * 0.08);
	const dry = $derived(above < 1.5);
	const y = (cm: number) => 202 - cm * 1.6;
	const marks = $derived([
		[overflow, t('Trop-plein', 'Overflow')], [probe, t('Membrane', 'Diaphragm')], [drained, t('Vanne ouverte', 'Valve open')]
	] as [number, string][]);
</script>

<figure class="dotted">
	<svg viewBox="0 0 420 222" role="img" aria-label={t('Coupe du bassin : la sonde pend à 26 cm du fond, sous un trop-plein à 95 cm', 'Pond cross-section: the probe hangs 26 cm above the bottom, below an overflow at 95 cm')}>
		<rect x="46" y={y(water)} width="222" height={202 - y(water)} fill="#60c3e5" opacity=".55" />
		<path d="M46 {y(water)}H268" stroke="#0284b6" stroke-width="2" />
		{#each marks as [cm, name]}
			<path d="M46 {y(cm)}H286" stroke="currentColor" stroke-dasharray="3 4" opacity=".55" />
			<text x="292" y={y(cm) + 4}>{name} · {cm}</text>
		{/each}
		<path d="M40 18V208H274V18" fill="none" stroke="#a6a8a9" stroke-linejoin="round" stroke-width="12" />
		<path d="M268 {y(overflow) - 5}H286" stroke="#8b9096" stroke-width="10" />
		<path d="M12 8H72V{y(probe) - 32}" fill="none" stroke="#303339" stroke-width="4" stroke-linejoin="round" />
		<rect x="65" y={y(probe) - 34} width="14" height="30" rx="3" fill="#b4babf" stroke="#6d747a" />
		<rect x="65" y={y(probe) - 6} width="14" height="7" rx="2" fill="#303339" />
		{#if !dry}
			<path d="M108 {y(water)}V{y(probe)}m-6 0h12M102 {y(water)}h12" fill="none" stroke="#ee561d" stroke-width="2.5" />
			<text x="122" y={(y(water) + y(probe)) / 2 + 4} class="depth">{above} cm</text>
		{/if}
	</svg>
	<div class="space-y-3">
		<p class="label-mono">{t('Simulation · cotes estimées', 'Simulation · estimated heights')}</p>
		<label>
			<span>{t('Niveau d’eau', 'Water level')} <b>{water} cm</b></span>
			<input type="range" min={drained} max={overflow} bind:value={water} />
		</label>
		<dl aria-live="polite">
			<dt>{t('Courant', 'Current')}</dt><dd>{decimal(current, 2)} mA</dd>
			<dt>Home Assistant</dt><dd>{dry ? t('Eau sous la sonde', 'Water below probe') : `${water} cm`}</dd>
		</dl>
		<div class="flex flex-wrap gap-4">
			<button type="button" class="text-link" onclick={() => water = drained}>{t('Vanne ouverte', 'Valve open')}</button>
			<button type="button" class="text-link" onclick={() => water = overflow}>{t('Bassin plein', 'Pond full')}</button>
		</div>
	</div>
</figure>

<style>
	figure { margin-top: 22px; display: grid; grid-template-columns: 1.4fr 1fr; align-items: center; gap: 20px; padding: 20px; border: 1px solid var(--line); border-radius: 12px; font-size: 14px; color: var(--ink); }
	svg { width: 100%; fill: currentColor; font: 650 12.5px var(--font-sans); }
	.depth { font: 650 15px var(--font-mono); }
	label { display: grid; gap: 6px; }
	label span { display: flex; justify-content: space-between; gap: 8px; }
	input { width: 100%; height: 24px; accent-color: var(--accent); }
	dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; align-items: baseline; }
	dd, b { font: 700 16px var(--font-mono); color: var(--accent-text); }
	dd { text-align: right; }
	@media (width < 720px), (900px < width < 1100px) { figure { grid-template-columns: 1fr; padding: 12px; } }
</style>
