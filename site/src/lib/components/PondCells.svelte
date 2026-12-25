<script lang="ts">
	import { decimal, t } from '$lib/stores/language.svelte';
	import { runtime, season } from '$lib/data/cells';

	let { notes, record, version }: { notes: Record<string, string>; record: (key: string, value: string) => void; version: 'B' | 'R' } = $props();
	const result = $derived(runtime(notes, version));
	const cells = $derived([['B', t('Alcalines', 'Alkaline')], ['R', t('Rechargeables NiMH', 'Rechargeable NiMH')]]);
</script>

<section class="panel sheet">
	<h2 class="title">{t('Les piles tiendront-elles une saison ?', 'Will the batteries last a season?')}</h2>
	<p class="lead">{t('Quatre piles AA, changées ou rechargées au printemps et à l’automne : chaque jeu doit tenir six mois. Remplace la veille par ta mesure, c’est elle qui décide.', 'Four AA cells, replaced or recharged in spring and autumn: each set must last six months. Replace the sleep current with your own reading, as it decides the result.')}</p>
	<div class="options">
		{#each cells as [id, name]}
			<button type="button" class="button" aria-pressed={version === id} onclick={() => record('version', id)}>{name}</button>
		{/each}
	</div>
	<label class="flex-wrap">{t('Courant de veille (µA)', 'Sleep current (µA)')}<input class="w-28 rounded-lg border border-[var(--line)] px-3 py-1" inputmode="decimal" value={notes.veille ?? '40'} oninput={e => record('veille', e.currentTarget.value)} /></label>
	<h3 class="mt-6">{t('Une mesure toutes les…', 'Take a reading every…')}</h3>
	<div class="options">
		{#each [15, 30, 60] as minutes}
			<button type="button" class="button" aria-pressed={Number(notes.rythme ?? 30) === minutes} onclick={() => record('rythme', String(minutes))}>{minutes} min</button>
		{/each}
	</div>
	<div class="summary" aria-live="polite">
		{#if result}
			<div class="grid gap-3 sm:grid-cols-3">
				<div>{t('Consommation', 'Consumption')}<div class="price">{decimal(result.daily, 1)} {t('mAh/j', 'mAh/day')}</div></div>
				<div>{t('Avec 35 % de réserve', 'With 35% reserve')}<div class="price">{result.days} {t('jours', 'days')}</div></div>
				<div>{t('Veille maximale pour six mois', 'Maximum sleep current for six months')}<div class="price">{result.limit > 0 ? `${result.limit} µA` : '—'}</div></div>
			</div>
			<p class="mt-4"><strong>{result.days >= season
				? t('Un jeu suffit entre deux entretiens.', 'One set is enough between two services.')
				: t('Trop court. Espace les mesures ou réduis la veille avant de commander la carte.', 'Too short. Space out the readings or reduce the sleep current before ordering the board.')}</strong></p>
		{:else}{t('Indique un courant de veille entre 0 et 10 000 µA.', 'Enter a sleep current between 0 and 10,000 µA.')}{/if}
	</div>
	<p>{t('La fiche Heltec annonce moins de 10 µA de veille. Des utilisateurs ont mesuré de 38 à 870 µA selon le programme : mesure la tienne avant tout autre achat.', 'The Heltec datasheet quotes less than 10 µA in sleep. Users have measured 38 to 870 µA depending on the firmware, so measure yours before buying anything else.')}</p>
	<p class="meta mt-3">{t('Hypothèses : 2 500 mAh pour des alcalines, 2 000 mAh pour des AA rechargeables après six mois, et 0,105 mAh par mesure. À vérifier sur le prototype. Le froid réduit surtout la capacité des alcalines. Des AA lithium 1,5 V le supportent, mais leur tension chute d’un coup à la fin : change-les à date fixe. Le programme mesure toutes les 30 min, ce calcul ne le modifie pas.', 'Assumptions: 2,500 mAh for alkaline cells, 2,000 mAh for rechargeable AA after six months, and 0.105 mAh per reading. To be verified on the prototype. Cold mostly affects alkaline cells. 1.5 V lithium AA cells cope with it, but their voltage drops suddenly at the end, so replace them on a fixed date. The firmware takes a reading every 30 min and this calculation does not change it.')}</p>
	<a class="button primary mt-5" href="#etape-4">{t('Mesurer la veille', 'Measure the sleep current')}</a>
</section>
