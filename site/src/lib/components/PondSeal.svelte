<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
</script>

<section class="seal">
	<svg viewBox="0 0 430 280" role="img" aria-label={t('Coupe de la paroi supérieure : antenne et écrou dehors, joint comprimé sous l’épaulement intérieur de la traversée SMA, câble coaxial vers E2 dans le coffret.', 'Top wall cross-section: antenna and nut outside, seal compressed under the inner shoulder of the SMA bulkhead and coax running to E2 inside the case.')}>
		<defs>
			<pattern id="abs" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
				<rect width="7" height="7" fill="#555d68" />
				<path d="M1 0V7" stroke="#9099a6" stroke-width="2" />
			</pattern>
		</defs>
		<text x="18" y="28" class="zone">{t('EXTÉRIEUR', 'OUTSIDE')}</text>
		<text x="18" y="256" class="zone">{t('INTÉRIEUR', 'INSIDE')}</text>
		<path d="M18 137H194V160H18ZM236 137H412V160H236Z" fill="url(#abs)" />
		<path d="M195 72H235V169H195Z" fill="#e5ab43" stroke="#8b5b20" />
		{#each Array(8) as _, i}
			<path d="M194 {79+i*6}l9 2m24 -2 9 2" stroke="#916120" stroke-width="2" />
		{/each}
		<path d="M194 19H236V55H194Z" fill="#2a2f36" />
		<rect x="186" y="51" width="58" height="20" rx="4" fill="#434b54" />
		<path d="M189 71H241V94H189Z" fill="#dda443" stroke="#8b5b20" />
		<path d="M178 113H252V131H178Z" fill="#efbc58" stroke="#8b5b20" />
		<path d="M195 114V131M235 114V131" stroke="#a57833" stroke-width="2" />
		<rect x="176" y="131" width="78" height="6" rx="2" fill="#aaaeb8" />
		<path d="M179 169H251V183H179ZM201 183H229V194H201Z" fill="#eab049" stroke="#8b5b20" />
		{#each [187,243] as x}
			<rect {x} y="160" width="12" height="9" rx="4" fill="#f65c1c" />
		{/each}
		<path d="M215 194V218Q215 244 242 244H271" fill="none" stroke="#5b6372" stroke-width="9" />
		<rect x="204" y="190" width="22" height="24" rx="4" fill="#313640" />
		<g fill="none" stroke="currentColor" stroke-width="1.3">
			<path d="M237 39H270M177 122H151L131 102H18M255 134H269L293 110H411M179 164H145L121 191H18M251 176H270L292 201H411" />
		</g>
		<text x="279" y="44">{t('Antenne SMA', 'SMA antenna')}</text>
		<text x="18" y="94">{t('Écrou', 'Nut')}</text>
		<text x="300" y="102">{t('Rondelle', 'Washer')}</text>
		<text x="18" y="211">{t('Joint torique', 'O-ring')}</text>
		<text x="284" y="222">{t('Épaulement', 'Shoulder')}</text>
		<text x="281" y="250">{t('Vers E2', 'To E2')}</text>
	</svg>
	<div>
		<h3>{t('Où passe l’antenne ?', 'How does the antenna connect?')}</h3>
		<p>{t('Seule la traversée SMA femelle franchit la paroi. Le câble U.FL reste à l’intérieur. Sur cet exemple, le joint orange est comprimé entre l’épaulement et la face intérieure.', 'Only the female SMA bulkhead passes through the wall. The U.FL cable stays inside. Here, the orange seal is compressed between the shoulder and the inner wall.')}</p>
		<p>{t('Choisis une zone plane hors du joint du couvercle. Vérifie l’épaisseur admissible, le perçage, le côté du joint et le serrage sur le plan du raccord reçu. Ébavure puis monte la traversée sans faire tourner le câble.', 'Choose a flat area clear of the lid gasket. Check the permitted thickness, hole size, seal placement and tightening torque against the drawing supplied with the connector. Deburr the hole and fit the bulkhead without twisting the cable.')}</p>
		<p><strong>{t('Avant l’électronique :', 'Before fitting the electronics:')}</strong> {t('teste les projections avec les deux gaines serrées, l’antenne montée et du papier absorbant dans le coffret vide. Inspecte les trois passages et sèche complètement.', 'with both glands tightened onto the cable jackets and the antenna fitted, put absorbent paper inside the empty enclosure and test for splashes. Inspect all three openings and dry thoroughly.')}</p>
	</div>
</section>

<style>
	.seal { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 5fr); align-items: center; gap: 24px; margin-top: 24px; border-top: 1px solid var(--line); padding-top: 22px; break-inside: avoid; }
	svg { width: 100%; font: 700 16px var(--font-sans); color: var(--body); fill: var(--ink); }
	.zone { font: 650 13px var(--font-mono); letter-spacing: 1px; fill: var(--accent-text); }
	p { font-size: 15px; margin-top: 9px; }
	@media (width < 800px) { .seal { grid-template-columns: 1fr; gap: 12px; } }
</style>
