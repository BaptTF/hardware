<script lang="ts">
	import { language, t } from '$lib/stores/language.svelte';
	import { ArrowDown, ArrowUp, Blinds } from '@lucide/svelte';
	import { VOLETS as VOLETSByLanguage } from './installation';
	import { REGLAGES_ETHERNET, REGLAGES_RADIO } from './montage';

	const VOLETS = $derived(VOLETSByLanguage[language.current]);

	let { mode }: { mode: 'ethernet' | 'radio' | 'volets' } = $props();
	const ms = (value: number) => `${value.toLocaleString(t('fr-FR', 'en-GB'))} ms`;
</script>

{#if mode === 'volets'}
	<div class="shutters">
		{#each VOLETS as volet}
			<div>
				<Blinds size={26} />
				<strong>{volet.nom}</strong>
				<code>{volet.entite}</code>
				<span><ArrowUp size={16} />{t('Montée', 'Up')} <b>{ms(volet.montee)}</b></span>
				<span><ArrowDown size={16} />{t('Descente', 'Down')} <b>{ms(volet.descente)}</b></span>
			</div>
		{/each}
	</div>
	<p>{t('Temps enregistrés dans le boîtier · Repeats : 2. Chronomètre les courses sur place avant de te fier aux pourcentages.', 'Times stored in the gateway · Repeats: 2. Time the full travel on site before relying on percentages.')}</p>
{:else}
	<dl>
		{#if mode === 'radio'}
			{#each REGLAGES_RADIO as r}
				<div>
					<dt>{r.champ}{#if r.broche}<small>CC1101 · {r.broche}</small>{/if}</dt>
					<dd>{t(r.valeur, r.valeur.replace(',', '.'))}</dd>
				</div>
			{/each}
		{:else}
			{#each REGLAGES_ETHERNET as [champ, valeur]}
				<div><dt>{champ}</dt><dd>{valeur === 'coché' ? t(valeur, 'checked') : valeur}</dd></div>
			{/each}
		{/if}
	</dl>
{/if}

<style>
	.shutters, dl { display: grid; gap: 12px; margin-top: 20px; font-size: 14px; line-height: 1.5; }
	.shutters { grid-template-columns: repeat(auto-fit, minmax(min(100%, 205px), 1fr)); }
	.shutters div { background: var(--subtle); border-radius: 12px; padding: 18px 14px; break-inside: avoid; }
	.shutters :global(svg) { color: var(--accent-text); }
	strong { display: block; margin-block: 12px 2px; font-size: 16px; color: var(--ink); }
	code, small, p { font-size: 13px; color: var(--muted); }
	code { display: block; font-size: 12px; margin-bottom: 18px; }
	p { margin-top: 10px; }
	span, dl > div { display: flex; gap: 6px; align-items: center; }
	span { margin-top: 5px; font-size: 13px; }
	b, dd { font: 650 13px var(--font-mono); margin-left: auto; color: var(--ink); text-align: right; }
	dl { grid-template-columns: repeat(auto-fit, minmax(min(100%, 302px), 1fr)); gap: 0 36px; }
	dl > div { padding-block: 10px; border-top: 1px solid var(--line); break-inside: avoid; }
	small { margin-left: 9px; }
</style>
