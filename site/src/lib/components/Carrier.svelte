<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { onMount } from 'svelte';
	import { Box, Download, ExternalLink, Ruler } from '@lucide/svelte';
	import bom from '../../../../projects/multicapteur-esp32/hardware/MC-A.csv?raw';
	import bomEn from '../../../static/pcb/MC-A.en.csv?raw';
	import { checklist } from '$lib/stores/checklist.svelte';

	const shopping = $derived(t(bom, bomEn).trim().split('\n').slice(1).map(row => row.split(';')));
	const cables = $derived([
		['J3', 'INMP441', '3V3 → VDD · GND · SCK · SD · WS · GND → L/R', t('GPIO32 / 33 / 25. Micro en canal gauche. Câble court, idéalement 3 à 5 cm.', 'GPIO32 / 33 / 25. Left microphone channel. Use a short cable, ideally 3–5 cm.')],
		['J4', 'LD2410C', t('5V · GND · TX · RX · libre', '5V · GND · TX · RX · unused'), t('TX radar → GPIO16, RX radar ← GPIO17. Ne pas raccorder OUT.', 'Radar TX → GPIO16, radar RX ← GPIO17. Leave OUT disconnected.')],
		['J5', 'BH1750', '3V3 · GND · SCL · SDA', t('GPIO22 / 21. ADDR libre ou à la masse : 0x23.', 'GPIO22 / 21. Leave ADDR open or tie it to ground for 0x23.')],
		['J6', 'BME280', '3V3 · GND · SCL · SDA', t('GPIO22 / 21. 0x76 ou 0x77. Sur carte 6 broches : contrôler CSB et SDO.', 'GPIO22 / 21. 0x76 or 0x77. On a six-pin board, check CSB and SDO.')],
		['J7', 'SCD41', '3V3 · GND · SCL · SDA', t('GPIO22 / 21. Module compatible 3,3 V, adresse 0x62. Ne pas toucher la membrane.', 'GPIO22 / 21. 3.3 V-compatible module, address 0x62. Do not touch the membrane.')],
		['J8', t('PMS5003 · option', 'PMS5003 · optional'), t('5V → 1 · GND → 2 · TX → 5 · RX → 4 · libre', '5V → 1 · GND → 2 · TX → 5 · RX → 4 · unused'), t('TX du PMS → GPIO27, RX du PMS ← GPIO14. Laisser 3, 6, 7 et 8 libres sur le câble 8 voies.', 'PMS TX → GPIO27, PMS RX ← GPIO14. Leave pins 3, 6, 7 and 8 disconnected on the 8-way cable.')],
		['J9', t('Entrée alimentation', 'Power input'), t('5V régulé · GND', 'Regulated 5V · GND'), t('Vérifier le sens au multimètre avant insertion. Aucune protection contre l’inversion.', 'Verify polarity with a meter before plugging in. There is no reverse polarity protection.')]
	]);
	const before = $derived([
		['fit', t('Gabarit 96 × 60 mm vérifié à la règle. Les 38 broches tombent au centre des trous sans forcer.', 'Checked the 96 × 60 mm template with a ruler. All 38 pins line up with the holes without forcing them.')],
		['pins', t('DevKit WROOM compatible : ordre des deux rangées vérifié, entrée 5 V confirmée sur J1.19.', 'Compatible WROOM DevKit: verified the order of both rows and confirmed the 5 V input on J1.19.')],
		['test', t('Prototype stable pendant 24 h avec les capteurs retenus, sans redémarrage ni perte de mesure.', 'Prototype ran for 24 h with the selected sensors, with no reboots or missed readings.')],
		['parts', t('Boîtiers, entraxes, polarités et faisceaux vérifiés avec les pièces et leurs fiches techniques.', 'Checked packages, hole spacing, polarity and harnesses against the parts and their datasheets.')],
		['review', t('Schéma, vue Gerber, perçages et orientation de l’antenne relus avant le devis.', 'Reviewed the schematic, Gerber preview, drill files and antenna orientation before requesting a quote.')]
	]);
	const after = $derived([
		['bare', t('PCB nu contrôlé : état des pastilles, continuité de chaque liaison et absence de court-circuit entre rails.', 'Inspected the bare PCB: pads in good condition, continuity on each connection and no shorts between rails.')],
		['solder', t('Soudures inspectées à la loupe. U1, C5, contacts 1 et cavalier vérifiés.', 'Inspected solder joints under magnification. Checked U1, C5, pin 1 positions and jumper.')],
		['empty', t('J10 retiré, sans DevKit ni capteur : J11 et toutes les prises vérifiés au multimètre.', 'J10 removed, no DevKit or sensors: tested J11 and all connectors with a meter.')],
		['load', t('Chaque module ajouté hors tension, puis testé seul avant le suivant. Rails vérifiés en charge.', 'Added each module with power off and tested it before adding the next. Checked rails under load.')],
		['case', t('Après une heure en boîtier : température, CO₂, son, présence, lumière et Wi-Fi comparés au montage ouvert.', 'After an hour in the enclosure, compared temperature, CO₂, sound, presence, light and Wi-Fi with the open assembly.')],
		['stable', t('24 h en boîtier fermé : pas de redémarrage, de valeur figée ni de dérive inexpliquée dans Home Assistant.', '24 h with the lid closed: no reboots, stuck values or unexplained drift in Home Assistant.')]
	]);
	const fields = $derived([
		['room', t('Pièce / numéro du prototype', 'Room / prototype number'), t('Salon · MC-A 01', 'Living room · MC-A 01')],
		['model', t('Marquage du DevKit', 'DevKit marking'), t('Référence exacte imprimée', 'Exact printed part number')],
		['pitch', t('Entraxe entre rangées (mm)', 'Row spacing (mm)'), t('Mesure centre à centre', 'Measure centre to centre')],
		['length', t('Entre broches 1 et 19 (mm)', 'Pins 1 to 19 (mm)'), t('18 intervalles', '18 intervals')],
		['supply', t('J11.3 à vide / en charge (V)', 'J11.3 no load / under load (V)'), t('Rail 5 V', '5 V rail')],
		['sensor', t('J11.1 à vide / en charge (V)', 'J11.1 no load / under load (V)'), t('Rail capteurs 3,3 V', '3.3 V sensor rail')],
		['climate', t('Température ouvert / fermé (°C)', 'Temperature open / closed (°C)'), t('Après stabilisation', 'After stabilisation')],
		['health', t('Uptime / mémoire libre', 'Uptime / free memory'), t('Début et fin des 24 h', 'Start and end of the 24 h test')]
	]);
	const key = 'mc-a-workbench-v1';
	const task = (id: string) => `mc-a-${id}`;
	let notes = $state<Record<string, string>>({});
	let storage = $state<'loading' | 'local' | 'memory'>('loading');
	const remaining = $derived(before.filter(([id]) => !checklist.isChecked(task(id))).length);
	const dimensions = [['pitch', 25.4], ['length', 45.72]] as const;
	const different = $derived(dimensions.some(([id, expected]) => {
		const input = notes[id]?.trim();
		return input && !(Math.abs(Number(input.replace(',', '.')) - expected) <= 0.15);
	}));
	const missing = $derived(dimensions.some(([id]) => !notes[id]?.trim()));

	onMount(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
			if (saved && typeof saved === 'object') {
				notes = Object.fromEntries(Object.entries(saved).filter((pair): pair is [string, string] => typeof pair[1] === 'string'));
			}
			storage = 'local';
		} catch {
			storage = 'memory';
		}
	});

	$effect(() => {
		if (storage !== 'local') return;
		try {
			localStorage.setItem(key, JSON.stringify(notes));
		} catch {
			storage = 'memory';
		}
	});

	function exportNotes() {
		const lines = [
			`MC-A · ${new Date().toLocaleString(t('fr-CA', 'en-CA'))}`,
			...fields.map(([id, label]) => `${label} : ${notes[id] ?? ''}`),
			...before.concat(after).map(([id, label]) => `[${checklist.isChecked(task(id)) ? 'x' : ' '}] ${label}`),
			notes.observations ?? ''
		];
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
		link.download = t('MC-A-carnet.txt', 'MC-A-notebook.txt');
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}
</script>

{#snippet tasks(items: string[][])}
	{#each items as [id, text]}
		<label class="task"><input type="checkbox" checked={checklist.isChecked(task(id))} onchange={() => checklist.toggle(task(id))} />{text}</label>
	{/each}
{/snippet}

<section class="sheet panel reference">
	<div class="top">
		<div>
			<span class="label-mono">{t('MC-A · Révision A · À tester sur établi', 'MC-A · Revision A · Awaiting bench tests')}</span>
			<h2 class="title mt-2">{t('De la plaque d’essai au PCB', 'From breadboard to PCB')}</h2>
			<p class="lead">{t('Garde tes modules et le firmware. Soude les prises sur la carte, emboîte l’ESP32 et relie les capteurs par des fils courts. Tu pourras les déplacer ou les remplacer sans chauffer la carte.', 'Keep your modules and firmware. Solder the connectors to the board, plug in the ESP32 and attach the sensors with short leads. You can reposition or replace them without reheating the board.')}</p>
			<div class="actions">
				<a class="button primary" href="/pcb/MC-A-gabarit.pdf"><Ruler size={16} />{t('Gabarit 1:1', '1:1 template')}</a>
				<a class="button" href="#pcb-equipe"><Box size={16} />{t('PCB en 3D', '3D PCB')}</a>
			</div>
		</div>
		<a href="#pcb-nu" class="dotted preview">
			<img src="/esp32-pcb.webp" width="2100" height="1449" alt={t('MC-A vue de dessus, encoche de l’antenne en haut, USB en bas', 'Top view of the MC-A, with the antenna notch at the top and USB at the bottom')} />
			<span>{t('PCB nu · 96 × 60 mm · 2 couches', 'Bare PCB · 96 × 60 mm · 2 layers')}</span>
		</a>
	</div>
	<div class="summary">
		<strong>{t('Avant toute commande', 'Before ordering')}</strong>
		<p>{t('Le schéma et le routage passent les contrôles KiCad. Aucun exemplaire physique n’a encore été testé. Vérifie d’abord l’empreinte de ton ESP32 Type-C : « 38 broches » ne garantit ni la largeur ni le brochage.', 'The schematic and layout pass KiCad checks. No physical board has been tested yet. Check your USB-C ESP32 footprint first. A “38-pin” label guarantees neither width nor pinout.')}</p>
	</div>
	<h3>{t('01 · Vérifier ton exemplaire', '01 · Check your board')}</h3>
	<p>{t('Imprime le gabarit A4 à', 'Print the A4 template at')} <strong>{t('100 % sans ajustement', '100% scale without fitting to the page')}</strong>{t('. Vérifie les 96 mm à la règle. Pose la carte, USB en bas, puis mesure du centre d’une broche au centre de l’autre. Cible : 25,40 mm entre les rangées et 45,72 mm le long de chacune.', '. Check the 96 mm dimension with a ruler. Place the board USB end down and measure from pin centre to pin centre. Look for 25.40 mm between rows and 45.72 mm along each row.')}</p>
	<p>{t('Compare les 19 positions de chaque côté au', 'Compare all 19 positions on each side with the')} <a class="text-link" href="https://documentation.espressif.com/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html">{t('brochage DevKitC', 'DevKitC pinout')}</a> {t('et au', 'and the')} <a class="text-link" href="/pcb/MC-A-schema.pdf">{t('schéma MC-A', 'MC-A schematic')}</a>{t('. J1 à gauche : 3V3 en haut, 5V en bas. J2 à droite : GND en haut, CLK en bas. L’antenne doit tomber sur l’encoche. Si une position utilisée diffère, corrige le projet KiCad avant de continuer.', '. J1 on the left: 3V3 at the top, 5V at the bottom. J2 on the right: GND at the top, CLK at the bottom. The antenna should sit over the notch. If any pin in use differs, correct the KiCad project before continuing.')}</p>
	<div class="fields">
		{#each fields.slice(0, 4) as [id, label, placeholder]}
			<label>{label}<input type="text" {placeholder} bind:value={notes[id]} /></label>
		{/each}
	</div>
	<p role="status" class="result">{different ? t('Écart à vérifier : ne commande pas. Reprends la mesure et contrôle l’empreinte dans KiCad.', 'Check the discrepancy before ordering. Measure again and inspect the footprint in KiCad.') : missing ? t('Renseigne les deux mesures réelles, en mm.', 'Enter both actual measurements in mm.') : t('Mesures proches des cotes prévues. Confirme encore le positionnement sur le gabarit.', 'The measurements are close to the design dimensions. Confirm the fit on the template.')}</p>
	<p>{t('Le seuil d’alerte de 0,15 mm aide à relire tes mesures, ce n’est pas une tolérance de fabrication. Termine le', 'The 0.15 mm warning threshold helps you double-check measurements. It is not a manufacturing tolerance. Finish the')} <a class="text-link" href="#etape-13">{t('test de 24 h sur plaque d’essai', '24-hour breadboard test')}</a> {t('avant de faire produire la carte.', 'before having the board made.')}</p>

	<h3>{t('02 · Prévoir les pièces supplémentaires', '02 · Gather the extra parts')}</h3>
	<p>{t('Le panier du tutoriel couvre le prototype à fils. Pour la MC-A, il faut aussi les pièces ci-dessous et l’accès à un multimètre. Les prises JST-XH ont un pas de', 'The tutorial shopping list covers the wired prototype. For the MC-A you also need the parts below and access to a multimeter. JST-XH connectors have a pitch of')} <strong>{t('2,50 mm', '2.50 mm')}</strong>{t(', différent du pas de 2,54 mm des barrettes. Prends des fiches déjà câblées pour éviter le sertissage.', ', unlike the 2.54 mm headers. Buy pre-wired plugs to avoid crimping.')}</p>
	<details>
		<summary>{t('Liste d’achats par repère · une carte', 'Shopping list by reference · one board')}</summary>
		{#each shopping as [ref, count, part, note]}
			<div class="item">
				<strong>{ref}</strong><div>{part}<small>{note}</small></div><b>{count === '0' ? t('Non monté', 'Not fitted') : `× ${count}`}</b>
			</div>
		{/each}
	</details>
	<div class="actions">
		<a class="button" href={t('/pcb/MC-A.csv', '/pcb/MC-A.en.csv')} download><Download size={16} />{t('Liste CSV', 'CSV list')}</a>
		<a class="text-link" href="https://www.digikey.ca/en/products/detail/microchip-technology/MCP1826S-3302E-AB/1635996">{t('U1 chez DigiKey Canada', 'U1 at DigiKey Canada')}</a>
		<a class="text-link" href="https://www.jst.com/wp-content/uploads/2021/01/eXH.pdf">{t('Fiche JST-XH', 'JST-XH datasheet')}</a>
	</div>
	<h3>{t('03 · Obtenir ton PCB nu', '03 · Order your bare PCB')}</h3>
	<p>{t('Ouvre les sources dans KiCad 10 pour relire la carte. Le ZIP Gerber contient les 7 couches de fabrication et les 2 fichiers de perçage. Ouvre-le d’abord dans la visionneuse Gerber de KiCad. Contrôle la découpe de l’antenne, les quatre trous M3 et l’alignement des perçages sur les pastilles.', 'Open the source files in KiCad 10 to review the board. The Gerber ZIP contains seven fabrication layers and two drill files. Open it in KiCad’s Gerber viewer first. Check the antenna cutout, the four M3 holes and the alignment of all drill holes with their pads.')}</p>
	<div class="actions">
		<a class="button" href="/pcb/MC-A-sources.zip" download><Download size={16} />KiCad + OpenSCAD</a>
		<a class="button" href="/pcb/MC-A-schema.pdf">{t('Schéma électrique', 'Circuit schematic')}</a>
		<a class="button" href="/pcb/MC-A-gerbers-prototype.zip" download><Download size={16} />{t('Gerber + perçages', 'Gerbers and drills')}</a>
	</div>
	<div class="summary">
		<strong>{remaining || missing || different ? t('Commande en attente', 'Order on hold') : t('Contrôles déclarés · devis du prototype seulement', 'Checks marked complete · prototype quote only')}</strong>
		<p>{remaining} {t('contrôle(s) à faire.', 'checks left.')} {missing || different ? t('Cotes à confirmer.', 'Confirm the dimensions.') : ''} {t('Aucun achat automatique.', 'No automatic purchases.')}</p>
		{@render tasks(before)}
	</div>
	<p>{t('Après vérification, charge uniquement le ZIP Gerber chez un fabricant comme', 'Once checked, upload only the Gerber ZIP to a manufacturer such as')} <a class="text-link" href="https://jlcpcb.com/help/article/how-to-generate-gerber-and-drill-files-in-kicad-9">JLCPCB <ExternalLink size={13} class="inline" /></a>{t('. Demande un PCB nu, FR-4, 2 couches, 1,6 mm, cuivre 1 oz, vernis vert, sérigraphie blanche, finition sans plomb, sans pochoir ni assemblage. Si l’aperçu n’affiche pas 96 × 60 mm ou perd l’encoche, arrête. Compare le total livré à Montréal pour le plus petit lot. Monte un seul exemplaire.', '. Request a bare FR-4 PCB, two layers, 1.6 mm, 1 oz copper, green solder mask, white silkscreen and a lead-free finish, without a stencil or assembly. Stop if the preview is not 96 × 60 mm or the notch is missing. Compare delivered prices to Montréal for the smallest batch. Assemble just one board.')}</p>

	<h3>{t('04 · Souder, du plus bas au plus haut', '04 · Solder from shortest to tallest')}</h3>
	<div class="pair">
		<a href="#pcb-equipe" class="preview dotted"><img loading="lazy" src="/esp32-equipe.webp" width="2100" height="1449" alt={t('Carte équipée avec les prises XH, le régulateur et l’ESP32 sur supports', 'Populated board with XH connectors, regulator and socketed ESP32')} /><span>{t('Voir les deux faces en 3D', 'View both sides in 3D')}</span></a>
		<ol>
			<li>{t('Travaille hors tension avec extraction et lunettes. Avant de souder, présente toutes les pièces à sec. Laisse J11 vide.', 'Disconnect power, wear safety glasses and use fume extraction. Dry-fit all components before soldering. Leave J11 empty.')}</li>
			<li>{t('R1 : 100 kΩ entre SD et GND si le micro n’a pas ce rappel. Laisse R2 et R3 vides par défaut. Les rappels I²C des modules se mettent en parallèle.', 'R1: 100 kΩ between SD and GND if the microphone lacks this pull-down. Leave R2 and R3 unpopulated by default. The modules’ I²C pull-ups are in parallel.')}</li>
			<li>{t('Place C1–C4 sans polarité puis J10 sans cavalier. Oriente les prises J3–J9 suivant la sérigraphie. Pointe un contact, vérifie la position et termine par le dessous.', 'Fit non-polarised C1–C4, then J10 without a jumper. Align J3–J9 with the silkscreen. Tack one pin, check alignment and finish from below.')}</li>
			<li>{t('Aligne les deux supports de 19 contacts à l’aide du DevKit hors tension. Pointe leurs extrémités, laisse refroidir, retire le DevKit sans tordre les pattes, puis soude les autres contacts.', 'Align the two 19-pin sockets with the unpowered DevKit. Tack the end pins, let them cool, remove the DevKit without bending the pins and solder the remaining contacts.')}</li>
			<li>{t('U1 : languette métallique vers le haut du dessin, côté antenne. C5 : bande négative côté J7, patte positive sur le +. Inspecte chaque joint à la loupe.', 'U1: metal tab towards the top of the drawing, on the antenna side. C5: negative stripe towards J7, positive lead on +. Inspect every joint under magnification.')}</li>
		</ol>
	</div>
	<p><a class="text-link" href="/outillage/">{t('Préparer l’atelier de soudure', 'Set up the soldering bench')}</a> {t('· Si les modules portent déjà des barrettes, utilise des embouts femelles isolés côté capteur ou un adaptateur adapté. Ne dessoude pas les capteurs pour les faire ressembler au rendu.', '· If the modules already have headers, use insulated female connectors at the sensor end or a suitable adapter. Do not desolder the sensors to match the render.')}</p>

	<h3>{t('05 · Préparer et vérifier les faisceaux', '05 · Prepare and test the harnesses')}</h3>
	<p>{t('Lis les prises côté composants, encoche en haut.', 'Read the connectors from the component side, notch at the top.')} <strong>{t('Contact 1 à gauche, pastille carrée.', 'Pin 1 is on the left, marked by a square pad.')}</strong> {t('Les positions ci-dessous sont celles du PCB, pas celles du module. Vérifie au bip, câble débranché, chaque contact jusqu’à sa destination. Étiquette les deux extrémités.', 'These positions are on the PCB, not the module. With the cable disconnected, check continuity from each contact to its destination. Label both ends.')}</p>
	{#each cables as [ref, name, pins, note]}
		<div class="item cable"><strong>{ref} · {name}</strong><div><code>{pins}</code><small>{note}</small></div></div>
	{/each}
	<p>{t('Ne suis pas la couleur des fils. Sur J4 et J8, la cinquième position n’est pas raccordée. Les trois prises I²C sont interchangeables. Garde leurs fils courts et vérifie que SDA et SCL au repos sont tirées vers 3,3 V, jamais 5 V.', 'Do not rely on wire colours. The fifth position on J4 and J8 is unused. The three I²C connectors are interchangeable. Keep the wires short and check that idle SDA and SCL are pulled up to 3.3 V, never 5 V.')}</p>

	<h3>{t('06 · Premier démarrage contrôlé', '06 · Controlled first power-up')}</h3>
	<div class="summary">
		<strong>{t('Une seule alimentation. Jamais USB + J9.', 'One supply only. Never connect USB and J9 together.')}</strong>
		<p>{t('Pour flasher, retire le DevKit de la MC-A et utilise son USB seul. Pour fonctionner, retire l’USB, installe la carte hors tension et alimente uniquement J9. Même sans le cavalier J10, les capteurs restent alimentés par J9. Ne branche aucun capteur tant que l’ESP32 est absent ou non alimenté.', 'To flash, remove the DevKit from the MC-A and use its USB port alone. To operate, unplug USB, insert the board with power off and supply J9 only. J9 still powers the sensors even without the J10 jumper. Do not connect sensors when the ESP32 is absent or unpowered.')}</p>
	</div>
	<ol>
		<li>{t('Tout débranché, vérifie l’absence de court-circuit franc entre 5 V, 3,3 V et GND. Le bip transitoire de charge de C5 peut disparaître. Un bip persistant impose de contrôler les soudures.', 'With everything unplugged, check for a hard short between 5 V, 3.3 V and GND. A brief beep while C5 charges may stop. If the beep persists, inspect the solder joints.')}</li>
		<li>{t('DevKit et capteurs retirés, J10 ouvert : vérifie d’abord la polarité du cordon seul. Alimente J9 en 5 V régulé, idéalement avec une alimentation de labo limitée à 100 mA pour ce test à vide.', 'With the DevKit and sensors removed and J10 open, check the power lead polarity on its own. Supply J9 with regulated 5 V, ideally from a bench supply limited to 100 mA for this no-load test.')}</li>
		<li>{t('Multimètre en tension continue, cordons COM et V/Ω. Noir sur J11.2, rouge sur J11.3 puis J11.1 : vise 5 V puis 3,3 V. Contrôle aussi la première broche des prises. Si la tension s’effondre, si U1 chauffe à vide ou si les rails sont inversés, coupe tout.', 'Set the meter to DC voltage with the leads in COM and V/Ω. Black on J11.2, red on J11.3 then J11.1: expect 5 V then 3.3 V. Also check pin 1 on each connector. Cut power if voltage collapses, U1 heats up with no load or the rails are reversed.')}</li>
		<li>{t('Coupe J9. Pose le cavalier J10, vérifie 5 V sur J1.19 sans DevKit, puis coupe à nouveau. Insère le DevKit déjà flashé, USB en bas. Reviens à une source 5 V / 2 A adaptée avant de tester le Wi-Fi.', 'Disconnect J9. Fit the J10 jumper, check for 5 V on J1.19 without the DevKit and switch off again. Insert the flashed DevKit with USB at the bottom. Switch to a suitable 5 V / 2 A supply before testing Wi-Fi.')}</li>
		<li>{t('Coupe J9 entre chaque ajout. Teste J5, J6, J7, J3, J4, puis J8 en option. Reprends les critères des', 'Disconnect J9 before each addition. Test J5, J6, J7, J3, J4 and optionally J8, in that order. Use the criteria in')} <a class="text-link" href="#etape-7">{t('étapes 7 à 12', 'steps 7–12')}</a>{t(', mais branche sur la MC-A et utilise les journaux réseau, pas l’USB.', ', but connect to the MC-A and use network logs, not USB.')}</li>
	</ol>
	<p>{t('Le', 'The')} <a class="text-link" href="https://sensirion.com/media/documents/E0F04247/631EF271/CD_DS_SCD40_SCD41_Datasheet_D1.pdf">SCD41</a> {t('peut demander 205 mA en pointe. Son rail 3,3 V est fourni par U1, sans liaison avec la sortie 3V3 du DevKit. Le multimètre ne prouve pas que l’ondulation reste sous 30 mV crête à crête : fais-la contrôler à l’oscilloscope sur le module pendant les mesures et les transmissions Wi-Fi.', 'can draw up to 205 mA. U1 supplies its 3.3 V rail independently of the DevKit’s 3V3 output. A multimeter cannot prove that ripple stays below 30 mV peak to peak. Check with an oscilloscope at the module during measurements and Wi-Fi transmissions.')}</p>
	<h3>{t('07 · Fermer et garder une trace', '07 · Close the case and record the results')}</h3>
	<p>{t('Essaie d’abord les supports et le passage du câble sur une petite impression. Fixe chaque module et le cordon, laisse l’entrée et la sortie du PMS5003 libres. Compare les mesures avec et sans couvercle au même endroit, puis surveille l’appareil 24 h dans Home Assistant avant de reproduire la carte.', 'Test the supports and cable entry on a small print first. Secure each module and the power cord. Leave the PMS5003 inlet and outlet clear. Compare readings with and without the lid in the same location, then monitor the device for 24 h in Home Assistant before building another board.')}</p>
	<div class="actions"><a href="#boitier" class="button">{t('Implantation 3D', '3D layout')}</a><a href="#boitier-eclate" class="button">{t('Vue éclatée', 'Exploded view')}</a><a href="#etape-14" class="text-link">Calibration</a></div>
	<div class="fields">
		{#each fields.slice(4) as [id, label, placeholder]}
			<label>{label}<input type="text" {placeholder} bind:value={notes[id]} /></label>
		{/each}
	</div>
	{@render tasks(after)}
	<label class="observations">{t('Observations, défauts et corrections', 'Observations, faults and fixes')}<textarea rows="4" placeholder={t('Date, adresse du BME280, mesures, essais du radar, modifications à prévoir…', 'Date, BME280 address, readings, radar tests, planned changes…')} bind:value={notes.observations}></textarea></label>
	<div class="actions">
		<button class="button primary" type="button" onclick={exportNotes}><Download size={16} />{t('Exporter le carnet', 'Export notebook')}</button>
		<small>{storage === 'memory' ? t('Stockage indisponible. Exporte avant de quitter.', 'Storage unavailable. Export before leaving.') : t('Carnet local à ce navigateur. Exporte-le avant de changer de pièce ou d’appareil.', 'This notebook is stored in this browser. Export it before switching rooms or devices.')}</small>
	</div>
</section>

<style>
	section { font-size: 15px; }
	.top, .pair { display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: center; }
	.pair { grid-template-columns: 1fr 1.15fr; }
	.preview { display: grid; text-align: center; color: var(--accent-text); font-weight: 750; border-radius: 12px; padding: 6px 6px 15px; font-size: 14px; border: 1px solid var(--line); }
	.preview:hover { border-color: var(--accent); }
	.label-mono, .result { color: var(--accent-text); }
	.actions { display: flex; flex-wrap: wrap; gap: 12px 18px; align-items: center; margin: 16px 0; }
	.actions .button { font-size: 14px; }
	h3 { margin-top: 32px; margin-bottom: 10px; }
	p + p, .pair, details { margin-top: 12px; }
	strong, summary { color: var(--ink); }
	summary { cursor: pointer; font-weight: 750; padding: 10px 0; }
	.item { display: grid; grid-template-columns: 130px 1fr auto; gap: 12px; padding: 13px 0; border-top: 1px solid var(--line); }
	.cable { grid-template-columns: minmax(150px, 24%) 1fr; font-size: 14px; }
	.cable:first-of-type, p + .cable { margin-top: 15px; }
	.item code { font: 600 13px/1.55 var(--font-mono); color: var(--ink); }
	small { display: block; font-size: 13px; color: var(--muted); }
	.item b { font: 650 13px var(--font-mono); }
	.task { display: flex; gap: 10px; padding: 8px 0; cursor: pointer; }
	.fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 20px 0 10px; }
	.fields label, .observations { display: grid; align-content: end; gap: 6px; color: var(--ink); font-size: 14px; font-weight: 700; }
	.observations { margin-top: 14px; }
	input[type=text], textarea { width: 100%; min-width: 0; font: 500 16px/1.55 var(--font-sans); padding: 10px 12px; border-radius: 8px; border: 1px solid var(--line); background: var(--subtle); }
	ol { padding-left: 20px; list-style: decimal; }
	li { padding-left: 4px; margin: 10px 0; }
	li::marker { color: var(--accent-text); font-weight: 800; }
	@media (width < 820px) {
		.top, .pair { grid-template-columns: 1fr; gap: 12px; }
		.item { grid-template-columns: 1fr; gap: 4px; }
	}
	@media (width < 600px) {
		.fields { grid-template-columns: minmax(0, 1fr); }
		.actions { gap: 8px; }
		.actions .button { font-size: 13px; }
	}
	@media print { .actions { display: none; } .item, .task { break-inside: avoid; } }
</style>
