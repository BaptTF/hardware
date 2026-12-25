<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { Download, Ruler } from '@lucide/svelte';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { stationFile, stationImage } from '$lib/data/stationImage';
	import PondSeal from './PondSeal.svelte';
	import bom from '../../../../projects/niveau-bassin/hardware/NB-B.csv?raw';
	import bomEn from '../../../static/bassin/NB-B.en.csv?raw';

	let { rechargeable }: { rechargeable: boolean } = $props();

	const blocks = $derived([
		[5, 15, t('Piles · J4', 'Cells · J4'), rechargeable ? t('4 AA, 4,8 V', '4 AA, 4.8 V') : t('4 AA, 6 V', '4 AA, 6 V')],
		[155, 15, 'U3 · K1', t('3,3 V, coupé', '3.3 V, switched')],
		[305, 15, 'U1', t('3,3 V → 24 V', '3.3 V → 24 V')],
		[305, 125, t('Sonde · J3', 'Probe · J3'), t('0 à 2 m d’eau', '0–2 m of water')],
		[305, 235, 'R1', '100 Ω'],
		[155, 235, 'U2 · ADS1115', t('Lit 0,4 à 2 V', 'Reads 0.4–2 V')],
		[5, 235, 'Heltec V3', 'LoRa 868 MHz']
	] as [number, number, string, string][]);
	const wires = $derived([
		['J3 · +24V', t('Sonde, positif', 'Probe, positive'), t('24 V pendant la mesure, puis coupé', '24 V during a reading, then off'), '#e23429'],
		['J3 · RET', t('Sonde, négatif', 'Probe, negative'), t('Retour du courant, 4 à 20 mA', 'Current return, 4–20 mA'), '#52555a'],
		['J3 · BLD', t('Blindage du câble', 'Cable shield'), t('Masse, côté coffret seulement', 'Ground, enclosure end only'), '#aeb4ba'],
		['J4 · A+', t('Coupleur, rouge', 'Holder, red'), rechargeable ? t('Quatre AA NiMH en série, environ 4,8 V', 'Four NiMH AA cells in series, about 4.8 V') : t('Quatre piles AA en série, environ 6 V', 'Four AA cells in series, about 6 V'), '#e23429'],
		['J4 · A−', t('Coupleur, noir', 'Holder, black'), t('Masse commune', 'Common ground'), '#52555a'],
		['J4 · B+ B−', t('Second coupleur', 'Second holder'), t('Facultatif, double la durée', 'Optional, doubles the runtime'), '#aeb4ba']
	]);
	const events = $derived([
		[t('Piles faibles', 'Low batteries'), t('« Piles à changer » s’allume avant la panne. Un message manquant pendant trois heures donne aussi l’alerte.', '“Batteries low” turns on before the station fails. Three hours without a message also raises an alert.')],
		[t('Programme bloqué', 'Firmware hangs'), t('Un chien de garde redémarre la carte après 30 s. La mesure suivante repart normalement.', 'A watchdog restarts the board after 30 s. The next reading runs normally.')],
		[t('Chute de tension', 'Voltage drop'), t('La carte dort 30 min avant de réessayer, pour laisser les piles remonter.', 'The board sleeps for 30 min before trying again, giving the batteries time to recover.')],
		[t('Câble coupé ou en court-circuit', 'Cut or shorted cable'), t('Home Assistant nomme la panne et n’affiche aucun niveau faux.', 'Home Assistant names the fault and never shows a false level.')],
		[t('Bassin vidé l’hiver', 'Pond drained in winter'), t('En mode Hivernage, l’alerte de niveau bas se tait. Une autre te prévient si l’eau remonte.', 'In winter mode the low-level alert stays quiet. Another one warns you if the water rises.')],
		[t('Orage', 'Thunderstorm'), t('D1 et D2 absorbent les surtensions du câble. Elles ne résistent pas à un impact direct.', 'D1 and D2 absorb surges on the cable. They cannot withstand a direct strike.')]
	]);
	const checks = $derived([
		['radio', t('Réception confirmée sur 209 m, à sec et après pluie.', 'Confirmed reception over 209 m, in dry conditions and after rain.')],
		['probe', t('Sonde 4–20 mA de plage 0–2 m, avec un tube d’air dans le câble.', '4–20 mA probe with a 0–2 m range and an air tube in the cable.')],
		['fit', t('Gabarit imprimé à 100 % : Heltec, module ADS1115 et borniers tombent en face.', 'Template printed at 100%: the Heltec, ADS1115 module and terminal blocks line up.')],
		['sleep', rechargeable ? t('Veille de la Heltec mesurée sous 86 µA.', 'Heltec sleep current measured below 86 µA.') : t('Veille de la Heltec mesurée sous 160 µA.', 'Heltec sleep current measured below 160 µA.')],
		['heights', t('Hauteurs de la membrane et du trop-plein relevées au centimètre.', 'Diaphragm and overflow heights measured to the centimetre.')]
	]);
	const rows = $derived(t(bom, bomEn).trim().split('\n').slice(1).map(line => line.split(';')));
	const complete = $derived(checklist.countChecked(checks.map(([id]) => `nb-b-build-${id}`)));
</script>

<section class="sheet panel">
	<span class="label-mono">{t('NB-B · Révision de prototype', 'NB-B · Prototype revision')}</span>
	<h2 class="title mt-1">{t('Une sonde, un câble, une carte', 'One probe, one cable, one board')}</h2>
	<p class="lead">{t('La sonde pend dans l’eau et renvoie un courant de 4 à 20 mA. La carte NB-B lui donne 24 V pendant deux secondes, lit ce courant, puis coupe tout jusqu’à la mesure suivante.', 'The probe hangs in the water and returns a 4–20 mA current. The NB-B board gives it 24 V for two seconds, reads the current, then switches everything off until the next reading.')}</p>
	<div class="summary"><strong>{t('Commence par l’essai radio.', 'Start with the radio test.')}</strong> {t('Si les messages ne passent pas la butte, aucune sonde ne servira.', 'If messages cannot get past the ridge, no probe will be of any use.')} <a class="text-link" href="#etape-2">{t('Préparer l’essai', 'Plan the test')}</a></div>
	<div class="grid gap-6 items-center md:grid-cols-2">
		<figure class="dotted">
			<svg viewBox="0 0 440 310" role="img" aria-label={t('Boucle de mesure : les piles alimentent U3, K1 commute, U1 produit 24 V pour la sonde, son courant revient par R1, U2 le lit et la Heltec l’envoie', 'Measurement loop: the batteries feed U3, K1 switches, U1 produces 24 V for the probe, its current returns through R1, U2 reads it and the Heltec sends it')}>
				<g fill="none" stroke-width="3">
					<path d="M135 45H155M285 45H305" stroke="#e23429" />
					<path d="M370 75V125" stroke="#f0701f" />
					<path d="M370 185V235" stroke="#2f7fd0" />
					<path d="M305 265H285M155 265H135" stroke="#2f7fd0" />
					<path d="M70 235V158H220V75" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" />
				</g>
				{#each blocks as [x, y, name, note]}
					<rect {x} {y} width="130" height="60" rx="9" />
					<text x={x + 65} y={y + 27} text-anchor="middle" class="name">{name}</text>
					<text x={x + 65} y={y + 46} text-anchor="middle">{note}</text>
				{/each}
				<text x="360" y="105" text-anchor="end">+24 V</text>
				<text x="360" y="215" text-anchor="end">4–20 mA</text>
				<text x="82" y="149">{t('Ve : allume la boucle', 'Ve: turns the loop on')}</text>
			</svg>
			<figcaption>{t('Tout est éteint entre deux mesures', 'Everything is off between readings')}</figcaption>
		</figure>
		<a href="#coffret-b" class="dotted"><img src={stationImage('coffret-b')} width="1950" height="1300" alt={t('Coffret ouvert avec la carte NB-B, le dessiccant et la sonde inox. Explorer en 3D.', 'Open enclosure with the NB-B board, desiccant and stainless probe. Explore in 3D.')} /></a>
	</div>
	<div class="wires">
		{#each wires as [pin, wire, info, color]}
			<div class="line"><strong style:border-color={color}>{pin}</strong><span>{wire}</span><small>{info}</small></div>
		{/each}
	</div>
	<p>{t('Suis l’étiquette de la sonde reçue : les couleurs varient d’un vendeur à l’autre. Laisse JP1 vide. Retire les piles avant toute connexion USB : une seule alimentation à la fois.', 'Follow the label on your probe: colours vary between sellers. Leave JP1 empty. Remove the batteries before connecting USB: only one power source at a time.')}</p>
</section>

<section class="sheet panel">
	<h3>{t('Ce que la station gère seule', 'What the station handles by itself')}</h3>
	{#each events as [event, answer]}
		<div class="row grid gap-2 sm:grid-cols-[230px_1fr]"><strong>{event}</strong><span>{answer}</span></div>
	{/each}
	<div class="summary"><strong>{t('Deux entretiens par an, au printemps et à l’automne.', 'Two services a year, in spring and autumn.')}</strong> {rechargeable ? t('Échange le bloc d’accus contre un jeu chargé.', 'Swap the pack for a charged set.') : t('Change les piles.', 'Replace the batteries.')} {t('Change aussi le dessiccant, rince la membrane sans la toucher et compare le niveau au mètre. Le zéro se règle à distance pendant l’hiver, sonde au sec.', 'Replace the desiccant too, rinse the diaphragm without touching it and compare the level with a tape measure. Zero can be set remotely in winter, while the probe is dry.')}</div>
</section>

<section class="panel sheet">
	<div class="grid gap-6 items-center md:grid-cols-2">
		<div>
			<h3>{t('01 · Vérifier l’empreinte, puis commander', '01 · Check the footprint, then order')}</h3>
			<p class="mt-3">{t('Imprime le gabarit à 100 % et pose les vraies pièces dessus. Le module ADS1115 doit avoir ses dix broches dans cet ordre : V, G, SCL, SDA, ADDR, ALRT, A0 à A3. La carte garde le contour et les fixations de la NB-A : même platine, même coffret.', 'Print the template at 100% and lay the actual parts on it. The ten pins of the ADS1115 module must be in this order: V, G, SCL, SDA, ADDR, ALRT, A0 to A3. The board keeps the NB-A outline and mounting holes: same plate, same enclosure.')}</p>
			<div class="actions">
				<a href={stationFile('gabarit-b.pdf')} class="button primary"><Ruler size={16}/>{t('Gabarit 1:1', '1:1 template')}</a>
				<a href={stationFile('schema-b.pdf')} class="button">{t('Schéma PDF', 'Schematic PDF')}</a>
			</div>
		</div>
		<a href="#carte-b" class="dotted"><img src={stationImage('carte-b')} width="1950" height="1300" alt={t('Carte NB-B équipée. Voir les deux faces en 3D.', 'Populated NB-B board. View both sides in 3D.')} /></a>
	</div>
	<details>
		<summary>{t('Pièces à prévoir · station et récepteur', 'Parts needed · station and receiver')}</summary>
		{#each rows as [ref, count, item, note]}
			<div class="row grid gap-2 md:grid-cols-[165px_1fr]"><strong>{ref} · × {count}</strong><div>{item}<p class="meta">{note}</p></div></div>
		{/each}
	</details>
	<div class="summary">
		<strong>{complete}/{checks.length} {t('· Contrôles avant fabrication', '· Pre-fabrication checks')}</strong>
		{#each checks as [id, text]}
			<label class="mt-3"><input type="checkbox" checked={checklist.isChecked(`nb-b-build-${id}`)} onchange={() => checklist.toggle(`nb-b-build-${id}`)} />{text}</label>
		{/each}
	</div>
	<p>{t('Schéma, routage et correspondance des quinze réseaux contrôlés avec KiCad 10. Aucune carte physique testée. Envoie le ZIP Gerber à un fabricant de PCB nus : FR-4, 2 couches, 1,6 mm, cuivre 1 oz.', 'Schematic, layout and all fifteen nets checked with KiCad 10. No physical board tested. Send the Gerber ZIP to a bare PCB manufacturer: FR-4, two layers, 1.6 mm, 1 oz copper.')}</p>
	<div class="actions">
		<a href={stationFile(t('NB-B.csv', 'NB-B.en.csv'))} class="button" download><Download size={16}/>{t('Nomenclature CSV', 'Parts list CSV')}</a>
		<a href={stationFile('NB-B-gerbers.zip')} class="button" download><Download size={16}/>{t('Gerber + perçages', 'Gerbers and drills')}</a>
		<a href={stationFile('NB-B-fabrication.zip')} class="button" download><Download size={16}/>KiCad + OpenSCAD + STL</a>
	</div>
	<h3>{t('02 · Souder du plus bas au plus haut', '02 · Solder from lowest to tallest')}</h3>
	<ol>
		<li>{t('Sur la carte nue, vérifie l’absence de court-circuit entre A+ et A−, puis entre +24V et RET.', 'On the bare board, check for shorts between A+ and A−, then between +24V and RET.')}</li>
		<li>{t('Soude R1 à R6, R5 debout. R1 est la 100 Ω de précision : toute la mesure repose sur elle.', 'Solder R1 to R6, with R5 upright. R1 is the precision 100 Ω part: the whole reading depends on it.')}</li>
		<li>{t('Soude D1 (P4KE33A) et D2 (P4KE6.8A), anneau côté K. Échangées, elles priveraient la sonde de ses 24 V. Ajoute D3 et D4 (1N5819) dans le même sens que le dessin.', 'Solder D1 (P4KE33A) and D2 (P4KE6.8A) with the band on the K side. If swapped, the probe would lose its 24 V supply. Add D3 and D4 (1N5819) as drawn on the board.')}</li>
		<li>{t('Ajoute K1, point vers la broche 1, et U3, face plate comme sur le dessin, puis les condensateurs, les supports de la Heltec, J3 et J4. Les fils de J3 entrent par le bas, ceux de J4 par la gauche.', 'Add K1 with its dot at pin 1 and U3 with its flat side as drawn, then the capacitors, the Heltec sockets, J3 and J4. J3 wires enter from the bottom, J4 wires from the left.')}</li>
		<li>{t('Termine par U1 et le module U2, soudé directement : un support finirait par s’oxyder dehors.', 'Finish with U1 and the U2 module, soldered directly: a socket would eventually corrode outdoors.')}</li>
		<li>{t('Avant d’insérer la Heltec, mets les piles et mesure 3,3 V entre les contacts 2 et 3 de J2. Retire les piles si la tension dépasse 3,4 V.', 'Before inserting the Heltec, fit the batteries and measure 3.3 V between contacts 2 and 3 of J2. Remove the batteries if it exceeds 3.4 V.')}</li>
	</ol>
	<h3>{t('03 · Préparer le coffret', '03 · Prepare the enclosure')}</h3>
	<ol>
		<li>{t('Perce deux entrées en bas : la sonde (PG9) et le bouchon respirant M12. L’antenne sort en haut.', 'Drill two holes at the bottom: the probe (PG9) and the M12 vent plug. The antenna exits at the top.')}</li>
		<li>{t('Teste d’abord le coffret vide aux projections, avec du papier absorbant à l’intérieur.', 'First splash-test the empty enclosure with absorbent paper inside.')}</li>
		<li>{t('Fais entrer le tube d’air de la sonde sans le plier et arrête-le près du dessiccant. Dehors, il aspirerait l’humidité jusqu’à la membrane.', 'Bring the probe’s air tube inside without kinking it and end it next to the desiccant. Outside, it would draw moisture down to the diaphragm.')}</li>
		<li>{t('Serre le PG9 juste assez pour l’étanchéité. Trop serré, il écrase le tube d’air et la mesure suit la météo.', 'Tighten the PG9 gland just enough to seal. Overtightened, it crushes the air tube and the reading follows the weather.')}</li>
	</ol>
	<PondSeal />
	<div class="actions">
		<a class="button" href="#immergee">{t('Sonde dans l’eau', 'Probe in the water')}</a>
		<a class="button" href="#hivernage">{t('Bassin ouvert l’hiver', 'Pond drained for winter')}</a>
		<a class="button" href="#etape-7">{t('Poser la station', 'Install the station')}</a>
	</div>
</section>

<style>
	.label-mono { color: var(--accent-text); }
	.dotted { display: block; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
	svg { fill: var(--ink); width: 100%; padding: 8px; font: 600 14px var(--font-sans); color: var(--body); }
	rect { fill: var(--surface); stroke: var(--line); stroke-width: 1.5; }
	.name { font: 750 15px var(--font-mono); }
	figcaption { text-align: center; padding: 4px 10px 12px; font-size: 13px; }
	.line { display: grid; grid-template-columns: 1fr 1.3fr 2.2fr; gap: 10px; padding-block: 12px; border-bottom: 1px solid var(--line); font: 580 14px/1.6 var(--font-mono); }
	.line strong { padding-left: 10px; border-left: 5px solid; }
	small { font: 650 14px/1.6 var(--font-sans); }
	.wires, details, .actions { margin-block: 18px; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
	summary { cursor: pointer; font-weight: 800; }
	h3:not(:first-child) { margin-top: 26px; }
	ol { list-style: decimal; padding-left: 24px; margin-top: 12px; }
	li { padding-left: 4px; margin-bottom: 10px; }
	li::marker { color: var(--accent-text); font-weight: 800; }
	@media (width < 690px) {
		.line { grid-template-columns: 1fr 1.3fr; gap: 6px; font-size: 12.5px; }
		small { grid-column: 1/-1; font-size: 13px; }
		.actions .button { font-size: 13px; }
	}
</style>
