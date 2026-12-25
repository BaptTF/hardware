<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { Download, Ruler } from '@lucide/svelte';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { stationFile, stationImage } from '$lib/data/stationImage';
	import PondSeal from './PondSeal.svelte';
	import bom from '../../../../projects/niveau-bassin/hardware/NB-A.csv?raw';
	import bomEn from '../../../static/bassin/NB-A.en.csv?raw';

	let { packed }: { packed: boolean } = $props();

	const wires = $derived([
		['1 · VCC', 'Ve · J2.1', 'J3.1', t('Alimentation commutée 3,3 V', 'Switched 3.3 V supply'), '#e23429'],
		['2 · GND', 'GND · J2.2', 'J3.2', t('Masse commune', 'Common ground'), '#52555a'],
		['3 · RX', t('Non relié', 'Not connected'), t('Vide', 'Empty'), t('Isoler le fil : mode filtré', 'Insulate the lead for filtered mode'), '#3283da'],
		['4 · TX', 'GPIO18 · J3.9', 'J3.4', t('Vers RX de la Heltec, 9 600 bauds', 'To Heltec RX, 9,600 baud'), '#e4a304']
	]);
	const checks = $derived([
		['radio', t('Réception sur 209 m confirmée à sec et après pluie.', 'Confirmed reception over 209 m in dry conditions and after rain.')],
		['echo', t('Trois distances comparées à la règle, y compris la distance au niveau bas.', 'Checked three distances against a ruler, including the distance at low water.')],
		['fit', t('Cotes papier et broches vérifiées. Prise batterie, USB et coaxial accessibles.', 'Checked paper dimensions and pins. The battery socket, USB and coax are accessible.')],
		['pack', t('Source unique, polarité et tension vérifiées. Essais de nuit et de recharge concluants.', 'Verified a single power source, polarity and voltage. Overnight and charging tests passed.')],
		['box', t('Platine, presse-étoupe et traversée SMA adaptés aux pièces réelles.', 'Mounting plate, cable gland and SMA bulkhead fit the actual parts.')]
	]);
	const rows = $derived(t(bom, bomEn).trim().split('\n').slice(1).map(line => line.split(';')));
	const complete = $derived(checklist.countChecked(checks.map(([id]) => `nb-build-${id}`)));
</script>

<section class="sheet panel">
	<span class="label-mono">{t('NB-A · Révision de prototype', 'NB-A · Prototype revision')}</span>
	<h2 class="title mt-1">{t('D’abord trois fils, ensuite la carte', 'Three wires first, then the board')}</h2>
	<p class="lead">{t('La Heltec contient déjà le microcontrôleur, la radio, la prise batterie et la commande d’alimentation. Teste-la sans carte supplémentaire. Le PCB sert à fixer le câble de la sonde et à rendre l’émetteur démontable.', 'The Heltec already has the microcontroller, radio, battery socket and power control. Test it without an extra board. The PCB secures the probe cable and lets you remove the transmitter.')}</p>
	<div class="summary"><strong>{t('Ne commande pas la série.', 'Do not order a full batch.')}</strong> {t('Commence avec deux Heltec Wireless Stick Lite V3 HF, leurs antennes et deux câbles USB.', 'Start with two Heltec Wireless Stick Lite V3 HF boards, their antennas and two USB cables.')} <a class="text-link" href="#firmware">{t('Teste la radio sans sonde', 'Test the radio without the probe')}</a> {t('avant d’acheter le coffret ou de faire fabriquer le circuit.', 'before buying an enclosure or ordering a PCB.')}</div>
	<div class="grid gap-5 items-center md:grid-cols-2">
		<figure class="dotted">
			<svg viewBox="0 0 440 310" role="img" aria-label={t('Heltec vue de face, USB en haut : Ve et GND sur les deux premiers trous de gauche, TX de la sonde sur le neuvième trou à droite', 'Heltec front view, USB at the top: Ve and GND on the first two holes on the left, probe TX on the ninth hole on the right')}>
				<rect x="245" y="28" width="100" height="253" rx="9" fill="#232930"/>
				<rect x="275" y="21" width="40" height="31" rx="5" fill="#afb5bf"/>
				<text x="295" y="41" text-anchor="middle" fill="#24262a">USB</text>
				<rect x="263" y="83" width="64" height="156" rx="3" fill="#e7e5db"/>
				<text transform="translate(290 161) rotate(-90)" text-anchor="middle" fill="#232930">HELTEC · V3</text>
				<text transform="translate(310 161) rotate(-90)" text-anchor="middle" fill="#232930">WSL · HF</text>
				{#each Array(20) as _, i}
					{#each [251,339] as x}
						<circle cx={x} cy={59 + 11*i} r="3.7" fill="#eac074"/>
						<circle cx={x} cy={59 + 11*i} r="2.1" fill="#141416"/>
					{/each}
				{/each}
				<rect x="17" y="85" width="108" height="57" rx="10" fill="#232930"/>
				{#each [46,96] as x}
					<circle cx={x} cy="113" r="18" stroke="#090a0c" stroke-width="2" fill="#35393f"/>
					<circle cx={x} cy="113" r="12" fill="#24262a"/>
				{/each}
				<path d="M71 142V165" stroke="#35393f" stroke-width="10"/>
				<rect x="16" y="163" width="110" height="111" rx="8" fill="#35393f"/>
				<text x="70" y="66" text-anchor="middle">A02YYUW</text>
				<text x="228" y="46" text-anchor="end">J2</text><text x="359" y="46">J3</text>
				{#each wires as wire, i}
					<text x="27" y={187+i*25} fill="white">{wire[0]}</text>
					<path d={['M125 182H145V59H251','M125 207H158V70H251','M125 232H203','M125 257H178V295H365V147H339'][i]} stroke={wire[4]} fill="none" stroke-width="3.8" stroke-linejoin="round"/>
				{/each}
				<rect x="196" y="228" width="15" height="8" rx="2" fill="#636974"/>
				<text x="178" y="49">Ve</text><text x="177" y="91">GND</text>
				<text x="192" y="217" text-anchor="middle">{t('Isolé', 'Insulated')}</text><text x="351" y="136">GPIO18</text>
			</svg>
			<figcaption>{t('Essai sur table · Antenne et USB non dessinés', 'Bench test · Antenna and USB omitted')}</figcaption>
		</figure>
		<div class="space-y-3">
			<h3>{t('01 · Câbler la sonde sur table', '01 · Wire the probe on the bench')}</h3>
			<p>{t('Débranche USB et batterie. Blindage visible, USB en haut, compte les trous depuis le haut. Sur le', 'Disconnect USB and the battery. With the shield facing you and USB at the top, count the holes from the top. In the')} <a class="text-link" href="https://resource.heltec.cn/download/Wireless_Stick_Lite_V3/HTIT-WSL_V3.png">{t('dessin Heltec', 'Heltec drawing')}</a>{t(', J2 est à gauche et J3 à droite. La carte NB-A a sa propre numérotation.', ', J2 is on the left and J3 on the right. The NB-A board has its own numbering.')}</p>
			<p>{t('Identifie la', 'Identify the')} <a class="text-link" href="https://wiki.dfrobot.com/sen0311/">{t('prise DFRobot', 'DFRobot connector')}</a> {t('avant de brancher. Utilise un adaptateur pour conserver la fiche d’origine. Les couleurs du dessin sont des repères, pas une garantie.', 'before wiring. Use an adapter to keep the original plug. The colours in the drawing are a guide, not a guarantee.')}</p>
			<p><strong>{t('Ve n’est pas GPIO36.', 'Ve is not GPIO36.')}</strong> {t('Le programme met GPIO36 à zéro pour activer Ve. GPIO12, bien que visible, réinitialise la radio. N’utilise ni ce contact, ni le RX de programmation.', 'The firmware drives GPIO36 low to enable Ve. GPIO12 is exposed but resets the radio. Do not use that pin or the programming RX pin.')}</p>
		</div>
	</div>
	<div class="wires">
		<div class="line head"><span>{t('Sonde', 'Probe')}</span><span>{t('Heltec seule', 'Heltec alone')}</span><span>{t('Sur NB-A', 'On NB-A')}</span><span>{t('Fonction', 'Function')}</span></div>
		{#each wires as [pin, direct, screw, info, color]}
			<div class="line"><strong style:border-color={color}>{pin}</strong><span>{direct}</span><span>{screw}</span><small>{info}</small></div>
		{/each}
	</div>
	<p>{t('Branche l’antenne sur la prise', 'Attach the antenna to the')} <strong>LoRa E2</strong>{t(', pas sur celle du Wi-Fi. Confirme le marquage sur ta révision. Branche ensuite l’USB seul et utilise le profil', 'connector, not the Wi-Fi one. Check the marking on your revision. Then connect USB only and use the')} <a class="text-link" href="#firmware">banc</a>{t('. Vérifie Ve pendant la courte phase de lecture. Le fil RX du capteur reste isolé, pas à la masse.', 'profile. Verify Ve during the short reading window. Insulate the sensor RX wire; do not ground it.')}</p>
</section>

{#if packed}
<section class="panel sheet space-y-4">
	<h3>{t('Raccorder le pack 18650', 'Connect the 18650 pack')}</h3>
	<p>{t('Un pack 1S2P assemblé et protégé se branche sur JP1, la prise batterie de la Heltec. Jamais de pack 2S : la prise accepte 4,2 V au maximum.', 'An assembled, protected 1S2P pack plugs into JP1, the Heltec battery socket. Never use a 2S pack: the socket accepts 4.2 V at most.')} <strong>{t('USB débranché.', 'USB disconnected.')}</strong></p>
	<div class="grid items-center gap-5 md:grid-cols-2">
		<a href="#ouvert" class="dotted"><img src={stationImage('ouvert')} width="1950" height="1300" alt={t('Pack sanglé à gauche de la carte. Explorer le coffret en 3D.', 'Pack strapped to the left of the board. Explore the enclosure in 3D.')} /></a>
		<ol>
			<li>{t('Mesure la tension du pack : entre 3,0 et 4,2 V. Repère le + et le − au multimètre, sans te fier aux couleurs.', 'Measure the pack voltage: between 3.0 and 4.2 V. Identify + and − with a multimeter instead of trusting the colours.')}</li>
			<li>{t('Compare avec le marquage de JP1 sur ta carte. Le sens varie d’un vendeur à l’autre et une inversion détruit la Heltec.', 'Compare with the JP1 marking on your board. Polarity varies between sellers, and reversing it destroys the Heltec.')}</li>
			<li>{t('Sangle le pack sur la platine, à gauche de la NB-A, sans plier ses fils.', 'Strap the pack to the mounting plate, to the left of the NB-A, without bending its leads.')}</li>
			<li>{t('Recharge-le à la maison avec un chargeur 1S adapté, jamais sous 0 °C.', 'Recharge it at home with a suitable 1S charger, never below 0 °C.')}</li>
		</ol>
	</div>
	<div class="actions"><a class="button" href="#etape-4">{t('Mesurer la veille', 'Measure sleep current')}</a><a href="#comparatifs" class="text-link">{t('Calculer l’autonomie', 'Calculate runtime')}</a></div>
</section>
{:else}
<section class="panel sheet space-y-4">
	<h3>{t('Raccorder le kit solaire', 'Connect the solar kit')}</h3>
	<p>{t('Le', 'The')} <a class="text-link" href="https://voltaicsystems.com/5-watt-axon/">Voltaic AxON 5 W</a> {t('porte sa propre batterie V50 au dos du panneau. Utilise sa sortie M8 régulée, avec le câble W265 à fils libres. Ni panneau nu, ni kit CORE 12 V.', 'has its own V50 battery behind the panel. Use its regulated M8 output with the W265 flying lead cable. Never use a bare panel or a 12 V CORE kit.')} <strong>{t('JP1 reste vide et l’USB débranché.', 'Leave JP1 empty and USB disconnected.')}</strong></p>
	<div class="grid items-center gap-5 md:grid-cols-2">
		<a href="#alimentation" class="dotted"><img src={stationImage('alimentation')} width="1950" height="1300" alt={t('Deuxième entrée de câble à gauche. Explorer l’alimentation en 3D.', 'Second cable entry on the left. Explore the power wiring in 3D.')} /></a>
		<ol>
			<li>{t('Kit déconnecté, prépare un raccord débrochable isolé. Isole séparément les fils blanc et jaune. Introduis la gaine dans un presse-étoupe dédié par le bas.', 'With the kit disconnected, prepare an insulated, detachable connector. Insulate the white and yellow wires separately. Feed the jacket through its own gland from below.')}</li>
			<li>{t('Sur la Heltec seule, USB en haut, repère à droite J3.1 (5V) et J3.3 (GND). Sur NB-A, ce sont les soudures', 'With USB at the top of the Heltec, find J3.1 (5V) and J3.3 (GND) on the right. On the NB-A, these are solder joints')} <strong>{t('J2.1 et J2.3', 'J2.1 and J2.3')}</strong> {t('sous le support droit. J2.2 est le 3,3 V : ne pas l’utiliser.', 'under the right socket. J2.2 is 3.3 V: do not use it.')}</li>
			<li>{t('Avec la carte retirée, soude les deux fils du raccord sous ces pastilles libres, sans pont, puis isole et immobilise le faisceau. Vérifie au multimètre le repérage par continuité depuis le dessus.', 'Remove the board and solder the two connector leads to the underside of these unused pads without bridging them. Insulate and secure the harness. Check continuity from above to confirm the pin assignments.')}</li>
			<li>{t('À Montréal, vérifie la continuité jusqu’au M8 : rouge → 5 V, noir → GND. Pour un essai sans l’AxON, utilise une source 5 V régulée au brochage M8 vérifié. Monte l’antenne avant d’alimenter. N’émets pas en EU868 au Canada.', 'In Montréal, check continuity to the M8: red → 5 V, black → GND. To test without the AxON, use a regulated 5 V supply with the verified M8 pinout. Attach the antenna before applying power. Do not transmit on EU868 in Canada.')}</li>
		</ol>
	</div>
	<p>{t('Avant fermeture, vérifie la tension à l’entrée de la Heltec (4,7 à 6 V). Avant tout flash USB, déconnecte le faisceau complet. Le PCB NB-A n’intègre ni chargeur ni entrée solaire : ces fils sont ajoutés sur les contacts du support, pas au bornier J3 de la sonde.', 'Before closing the enclosure, check the Heltec input voltage (4.7–6 V). Disconnect the entire harness before flashing over USB. The NB-A has no charger or solar input. These wires connect to the socket pins, not probe terminal block J3.')}</p>
	<details>
		<summary>{t('Option · remonter la tension de la V50 dans Home Assistant', 'Optional · Report V50 voltage to Home Assistant')}</summary>
		<p>{t('Vérifie la', 'Check the')} <a class="text-link" href="https://docs.voltaicsystems.com/axon/monitoring/">{t('sortie analogique', 'analogue output')}</a> {t('du W265. Au multimètre, jaune par rapport à noir : attends environ 1,6 à 2,1 V et confirme le rapport ½ pour la version reçue. En cas de doute, garde les deux fils isolés et le profil solaire simple.', 'of the W265. Measure yellow relative to black. Expect about 1.6–2.1 V and verify the ½ ratio for your revision. If in doubt, leave both wires insulated and use the basic solar profile.')}</p>
		<p class="mt-3">{t('Hors tension, blanc isolé, jaune → résistance 10 kΩ → GPIO4 (Heltec J3.20, NB-A J2.20). Place 100 nF entre GPIO4 et GND près de la carte. Raccorde ce signal sur le même connecteur débrochable. Compare la tension publiée par le profil solaire-mesure au double de la lecture du multimètre. Ne déduis pas un pourcentage de la tension en charge.', 'With power off and white insulated, connect yellow → 10 kΩ resistor → GPIO4 (Heltec J3.20, NB-A J2.20). Fit 100 nF between GPIO4 and GND close to the board. Route this signal through the same detachable connector. Compare the voltage reported by the solaire-mesure profile with twice the meter reading. Do not infer a percentage from voltage while charging.')}</p>
	</details>
	<div class="actions"><a class="button" href="#etape-7">{t('Poser le panneau', 'Mount the panel')}</a><a href="#comparatifs" class="text-link">{t('Vérifier la réserve d’hiver', 'Check winter reserves')}</a></div>
</section>
{/if}

<section class="panel sheet">
	<div class="grid gap-6 items-center md:grid-cols-2">
		<div>
			<h3>{t('02 · Vérifier l’empreinte avant le devis', '02 · Check the footprint before requesting a quote')}</h3>
			<p class="mt-3">{t('Imprime le PDF à 100 % sans ajustement. Contrôle les 70 × 64 mm, puis les 48,26 mm entre les contacts 1 et 20. L’écartement de 20,32 mm entre rangées est une hypothèse à vérifier. Présente la Heltec, son connecteur batterie et les fils sans forcer.', 'Print the PDF at 100% scale without fitting to the page. Check the 70 × 64 mm outline and the 48.26 mm between pins 1 and 20. The assumed 20.32 mm row spacing needs verification. Dry-fit the Heltec, battery plug and wires without forcing them.')}</p>
			<div class="actions">
				<a href={stationFile('gabarit.pdf')} class="button primary"><Ruler size={16}/>{t('Gabarit 1:1', '1:1 template')}</a>
				<a href={stationFile('schema.pdf')} class="button">{t('Schéma PDF', 'Schematic PDF')}</a>
			</div>
		</div>
		<a href="#pcb" class="dotted"><img src={stationFile('pcb.webp')} width="1950" height="1300" alt={t('NB-A nue, bornier en bas à gauche. Ouvrir la vue 3D.', 'Bare NB-A, terminal block at bottom left. Open the 3D view.')} /></a>
	</div>
	<details>
		<summary>{t('Pièces à prévoir · station et récepteur', 'Parts needed · station and receiver')}</summary>
		{#each rows as [ref, count, item, note]}
			<div class="row grid gap-2 md:grid-cols-[165px_1fr]"><strong>{ref} · × {count}</strong><div>{item}<p class="meta">{note}</p></div></div>
		{/each}
	</details>
	<div class="actions">
		<a href={stationFile(t('NB-A.csv', 'NB-A.en.csv'))} class="button" download><Download size={16}/>{t('Nomenclature CSV', 'Parts list CSV')}</a>
		<a href="#achats" class="text-link">{t('Voir les prix et les fournisseurs', 'View prices and suppliers')}</a>
	</div>
	<div class="summary">
		<strong>{complete}/{checks.length} {t('· Contrôles avant fabrication', '· Pre-fabrication checks')}</strong>
		{#each checks as [id, text]}
			<label class="mt-3"><input type="checkbox" checked={checklist.isChecked(`nb-build-${id}`)} onchange={() => checklist.toggle(`nb-build-${id}`)} />{text}</label>
		{/each}
	</div>
	<p>{t('KiCad 10 : schéma, routage et correspondance des quatre réseaux contrôlés. Aucune carte physique testée. Ouvre l’archive Gerber dans GerbView : vérifie les deux encoches, les 4 trous de fixation et les pastilles. Si tout concorde, envoie uniquement ce ZIP à un fabricant de PCB nus comme JLCPCB. Choisis FR-4, 2 couches, 1,6 mm, cuivre 1 oz, vernis vert, finition sans plomb, sans assemblage. Vérifie l’aperçu et les frais livrés avant de payer.', 'KiCad 10: schematic, layout and all four nets checked. No physical board tested. Open the Gerber archive in GerbView and check both notches, the four mounting holes and the pads. If everything matches, send only this ZIP to a bare PCB manufacturer such as JLCPCB. Choose FR-4, two layers, 1.6 mm, 1 oz copper, green solder mask, lead-free finish and no assembly. Check the preview and delivered cost before paying.')}</p>
	<div class="actions">
		<a href={stationFile('NB-A-fabrication.zip')} class="button" download><Download size={16}/>KiCad + OpenSCAD + STL</a>
		<a href={stationFile('NB-A-gerbers.zip')} class="button" download><Download size={16}/>{t('Gerber + perçages', 'Gerbers and drills')}</a>
	</div>
	<h3>{t('03 · Souder et tester un exemplaire', '03 · Solder and test one board')}</h3>
	<div class="grid items-center gap-5 md:grid-cols-2 mt-3">
		<a href="#carte" class="dotted"><img src={stationFile('carte.webp')} alt={t('NB-A équipée avec la sonde débranchée. Voir les deux faces.', 'Populated NB-A with the probe disconnected. View both sides.')} width="1950" height="1300" /></a>
		<ol>
			<li>{t('Carte nue, vérifie au bip J1.1 → J3.1, J1.2 → J3.2 et l’absence de court-circuit entre les deux.', 'On the bare board, check continuity from J1.1 to J3.1 and J1.2 to J3.2, and make sure there is no short between them.')}</li>
			<li>{t('Soude R1 (1 kΩ), C1 (100 nF, non polarisé), puis les deux supports femelles. Pointe les extrémités avec la Heltec hors tension en gabarit. Retire-la avant de terminer.', 'Solder R1 (1 kΩ), C1 (100 nF, non-polarised) and both female headers. Tack the end pins with the unpowered Heltec as a jig. Remove it before finishing.')}</li>
			<li>{t('Oriente les entrées du bornier J3 vers le bord inférieur. Soude par-dessous. Contrôle à l’ohmmètre J3.4 → J2.9 : environ 1 kΩ. J3.3 reste isolé.', 'Point the J3 wire entries towards the bottom edge. Solder from below. Measure from J3.4 to J2.9 with an ohmmeter: expect about 1 kΩ. J3.3 stays isolated.')}</li>
			<li>{t('Insère la Heltec USB en haut. Antenne raccordée, refais l’essai USB sans pack puis débranche. Ne branche pas la batterie au bornier de la sonde.', 'Insert the Heltec with USB at the top. With the antenna attached, repeat the USB test without the pack, then unplug. Do not connect the battery to the probe terminal block.')}</li>
		</ol>
	</div>
	<h3 class="mt-6">{t('04 · Préparer le coffret à Montréal', '04 · Prepare the enclosure in Montréal')}</h3>
	<div class="grid gap-3 mt-4 sm:grid-cols-2">
		{#each [['platine', t('01 · Essai à blanc', '01 · Dry fit')], ['eclate', t('02 · Ordre des pièces', '02 · Assembly order')], ['alimentation', t('03 · Câbles et jonctions', '03 · Cables and splices')], ['ferme', t('04 · Prêt pour la pose', '04 · Ready to install')]] as [id, title]}
			<a class="dotted" href="#{id}">
				<img src={stationImage(id)} width="1950" height="1300" loading="lazy" alt="" />
				<strong class="block p-3 text-center">{title} · 3D</strong>
			</a>
		{/each}
	</div>
	<p class="mt-2">{t('Imprime seulement la platine intérieure, à plat, en PETG. Point de départ : buse 0,4 mm, couches 0,2 mm, quatre périmètres. Compare le modèle de 128 × 90 mm au fond utilisable et aux plots du coffret. Essaie les vis sur une chute. Ne perce pas le fond pour fixer la platine.', 'Print only the internal plate, flat, in PETG. Start with a 0.4 mm nozzle, 0.2 mm layers and four perimeters. Compare the 128 × 90 mm model with the usable base area and enclosure posts. Test the screws on scrap. Do not drill through the base to mount the plate.')}</p>
	<p class="mt-3">{packed ? t('À vide, marque une seule entrée en bas, pour l’A02YYUW.', 'With the enclosure empty, mark a single entry at the bottom for the A02YYUW.') : t('À vide, marque deux entrées en bas : W265 à gauche, A02YYUW à droite.', 'With the enclosure empty, mark two entries at the bottom: W265 on the left and A02YYUW on the right.')} {t('Mesure chaque gaine et vérifie le passage des fiches avant de percer. Si une fiche ne passe pas, prends un presse-étoupe divisible adapté. Serre sur la gaine et forme une boucle vers le bas. L’indice IP65 d’origine n’est pas garanti après perçage.', 'Measure each jacket and check plug clearance before drilling. If a plug will not pass through, use a suitable split gland. Tighten onto the jacket and leave a downward drip loop. Drilling voids any guarantee of the original IP65 rating.')}</p>
	<PondSeal />
	<p class="mt-3">{packed ? t('Après le test, sangle le pack à gauche et fixe la NB-A à droite.', 'After testing, strap the pack on the left and secure the NB-A on the right.') : t('Après le test, fixe les jonctions à gauche et la NB-A à droite. Laisse le M8 accessible.', 'After testing, secure the splices on the left and the NB-A on the right. Keep M8 accessible.')} {t('Hors tension, branche la sonde et le coaxial sur E2 LoRa. Vérifie les faisceaux, ajoute le dessiccant et ferme sans pincer les câbles.', 'With power off, connect the probe and snap the coax onto E2 LoRa. Check the harnesses, add desiccant and close the lid without pinching the cables.')}</p>
	<h3 class="mt-6">{t('05 · En France, sans rouvrir le coffret', '05 · In France, without reopening the case')}</h3>
	<p class="mt-3">{t('Fixe la sonde sur ses deux oreilles, face horizontale vers l’eau. Contrôle sa distance au trop-plein et à la paroi depuis la berge. Compare au relevé manuel après pluie et à niveau bas. En période de gel, l’écho peut indiquer la glace plutôt que l’eau.', 'Mount the probe by both lugs with its face horizontal, pointing at the water. From the bank, check clearance to the overflow and wall. Compare with manual readings after rain and at low water. In freezing weather the echo may reflect off ice instead of water.')}</p>
	<div class="actions">
		<a class="button" href="#antenne">{t('Traversée SMA', 'SMA feedthrough')}</a>
		{#if !packed}<a class="button" href="#alimentation">{t('Arrivée solaire', 'Solar input')}</a>{/if}
		<a class="button" href={packed ? '#pose' : '#solaire'}>{t('Position de la sonde', 'Probe position')}</a>
		<a class="text-link" href="#questions">{t('Consigner les essais', 'Log the tests')}</a>
	</div>
</section>

<style>
	.label-mono { color: var(--accent-text); }
	.dotted { display: block; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
	svg { fill: var(--ink); width: 100%; font: 650 14px var(--font-mono); }
	figcaption { text-align: center; padding: 10px; font-size: 13px; }
	.line { display: grid; grid-template-columns: 1fr 1.4fr 1fr 2.2fr; gap: 10px; padding-block: 12px; border-bottom: 1px solid var(--line); font: 580 14px/1.6 var(--font-mono); }
	.head, small { font: 650 14px/1.6 var(--font-sans); }
	.line strong { padding-left: 10px; border-left: 5px solid; }
	.wires, details, .actions { margin-block: 18px; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
	summary { cursor: pointer; font-weight: 800; }
	ol { list-style: decimal; padding-left: 24px; }
	li { padding-left: 4px; margin-bottom: 10px; }
	li::marker { color: var(--accent-text); font-weight: 800; }
	@media (width < 690px) {
		.line { grid-template-columns: 1fr 1.25fr .78fr; gap: 6px; font-size: 12px; }
		.line strong { padding-left: 5px; }
		.head span:last-child { display: none; }
		small { grid-column: 1/-1; font-size: 13px; }
		.actions .button { font-size: 13px; }
	}
</style>
