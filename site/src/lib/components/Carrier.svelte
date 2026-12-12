<script lang="ts">
	import { onMount } from 'svelte';
	import { Box, Download, ExternalLink, Ruler } from '@lucide/svelte';
	import bom from '../../../../projects/multicapteur-esp32/hardware/MC-A.csv?raw';
	import { checklist } from '$lib/stores/checklist.svelte';

	const shopping = bom.trim().split('\n').slice(1).map(row => row.split(';'));
	const cables = [
		['J3', 'INMP441', '3V3 → VDD · GND · SCK · SD · WS · GND → L/R', 'GPIO32 / 33 / 25. Micro en canal gauche. Câble court, idéalement 3 à 5 cm.'],
		['J4', 'LD2410C', '5V · GND · TX · RX · libre', 'TX radar → GPIO16, RX radar ← GPIO17. Ne pas raccorder OUT.'],
		['J5', 'BH1750', '3V3 · GND · SCL · SDA', 'GPIO22 / 21. ADDR libre ou à la masse : 0x23.'],
		['J6', 'BME280', '3V3 · GND · SCL · SDA', 'GPIO22 / 21. 0x76 ou 0x77. Sur carte 6 broches : contrôler CSB et SDO.'],
		['J7', 'SCD41', '3V3 · GND · SCL · SDA', 'GPIO22 / 21. Module compatible 3,3 V, adresse 0x62. Ne pas toucher la membrane.'],
		['J8', 'PMS5003 · option', '5V → 1 · GND → 2 · TX → 5 · RX → 4 · libre', 'TX du PMS → GPIO27, RX du PMS ← GPIO14. Laisser 3, 6, 7 et 8 libres sur le câble 8 voies.'],
		['J9', 'Entrée alimentation', '5V régulé · GND', 'Vérifier le sens au multimètre avant insertion. Aucune protection contre l’inversion.']
	];
	const before = [
		['fit', 'Gabarit 96 × 60 mm vérifié à la règle. Les 38 broches tombent au centre des trous sans forcer.'],
		['pins', 'DevKit WROOM compatible : ordre des deux rangées vérifié, entrée 5 V confirmée sur J1.19.'],
		['test', 'Prototype stable pendant 24 h avec les capteurs retenus, sans redémarrage ni perte de mesure.'],
		['parts', 'Boîtiers, entraxes, polarités et faisceaux vérifiés avec les pièces et leurs fiches techniques.'],
		['review', 'Schéma, vue Gerber, perçages et orientation de l’antenne relus avant le devis.']
	];
	const after = [
		['bare', 'PCB nu contrôlé : état des pastilles, continuité de chaque liaison et absence de court-circuit entre rails.'],
		['solder', 'Soudures inspectées à la loupe. U1, C5, contacts 1 et cavalier vérifiés.'],
		['empty', 'J10 retiré, sans DevKit ni capteur : J11 et toutes les prises vérifiés au multimètre.'],
		['load', 'Chaque module ajouté hors tension, puis testé seul avant le suivant. Rails vérifiés en charge.'],
		['case', 'Après une heure en boîtier : température, CO₂, son, présence, lumière et Wi-Fi comparés au montage ouvert.'],
		['stable', '24 h en boîtier fermé : pas de redémarrage, de valeur figée ni de dérive inexpliquée dans Home Assistant.']
	];
	const fields = [
		['room', 'Pièce / numéro du prototype', 'Salon · MC-A 01'],
		['model', 'Marquage du DevKit', 'Référence exacte imprimée'],
		['pitch', 'Entraxe entre rangées (mm)', 'Mesure centre à centre'],
		['length', 'Entre broches 1 et 19 (mm)', '18 intervalles'],
		['supply', 'J11.3 à vide / en charge (V)', 'Rail 5 V'],
		['sensor', 'J11.1 à vide / en charge (V)', 'Rail capteurs 3,3 V'],
		['climate', 'Température ouvert / fermé (°C)', 'Après stabilisation'],
		['health', 'Uptime / mémoire libre', 'Début et fin des 24 h']
	];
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
			`MC-A · ${new Date().toLocaleString('fr-CA')}`,
			...fields.map(([id, label]) => `${label} : ${notes[id] ?? ''}`),
			...before.concat(after).map(([id, label]) => `[${checklist.isChecked(task(id)) ? 'x' : ' '}] ${label}`),
			notes.observations ?? ''
		];
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
		link.download = 'MC-A-carnet.txt';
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
			<span class="label-mono">MC-A · Révision A · À tester sur établi</span>
			<h2 class="title mt-2">De la plaque d’essai au PCB</h2>
			<p class="lead">Garde tes modules et le firmware. Soude les prises sur la carte, emboîte l’ESP32 et relie les capteurs par des fils courts. Tu pourras les déplacer ou les remplacer sans chauffer la carte.</p>
			<div class="actions">
				<a class="button primary" href="/pcb/MC-A-gabarit.pdf"><Ruler size={16} />Gabarit 1:1</a>
				<a class="button" href="#pcb-equipe"><Box size={16} />PCB en 3D</a>
			</div>
		</div>
		<a href="#pcb-nu" class="dotted preview">
			<img src="/esp32-pcb.webp" width="2100" height="1449" alt="MC-A vue de dessus, encoche de l’antenne en haut, USB en bas" />
			<span>PCB nu · 96 × 60 mm · 2 couches</span>
		</a>
	</div>
	<div class="summary">
		<strong>Avant toute commande</strong>
		<p>Le schéma et le routage passent les contrôles KiCad. Aucun exemplaire physique n’a encore été testé. Vérifie d’abord l’empreinte de ton ESP32 Type-C : « 38 broches » ne garantit ni la largeur ni le brochage.</p>
	</div>
	<h3>01 · Vérifier ton exemplaire</h3>
	<p>Imprime le gabarit A4 à <strong>100 % sans ajustement</strong>. Vérifie les 96 mm à la règle. Pose la carte, USB en bas, puis mesure du centre d’une broche au centre de l’autre. Cible : 25,40 mm entre les rangées et 45,72 mm le long de chacune.</p>
	<p>Compare les 19 positions de chaque côté au <a class="text-link" href="https://documentation.espressif.com/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html">brochage DevKitC</a> et au <a class="text-link" href="/pcb/MC-A-schema.pdf">schéma MC-A</a>. J1 à gauche : 3V3 en haut, 5V en bas. J2 à droite : GND en haut, CLK en bas. L’antenne doit tomber sur l’encoche. Si une position utilisée diffère, corrige le projet KiCad avant de continuer.</p>
	<div class="fields">
		{#each fields.slice(0, 4) as [id, label, placeholder]}
			<label>{label}<input type="text" {placeholder} bind:value={notes[id]} /></label>
		{/each}
	</div>
	<p role="status" class="result">{different ? 'Écart à vérifier : ne commande pas. Reprends la mesure et contrôle l’empreinte dans KiCad.' : missing ? 'Renseigne les deux mesures réelles, en mm.' : 'Mesures proches des cotes prévues. Confirme encore le positionnement sur le gabarit.'}</p>
	<p>Le seuil d’alerte de 0,15 mm aide à relire tes mesures, ce n’est pas une tolérance de fabrication. Termine le <a class="text-link" href="#etape-13">test de 24 h sur plaque d’essai</a> avant de faire produire la carte.</p>

	<h3>02 · Prévoir les pièces supplémentaires</h3>
	<p>Le panier du tutoriel couvre le prototype à fils. Pour la MC-A, il faut aussi les pièces ci-dessous et l’accès à un multimètre. Les prises JST-XH ont un pas de <strong>2,50 mm</strong>, différent du pas de 2,54 mm des barrettes. Prends des fiches déjà câblées pour éviter le sertissage.</p>
	<details>
		<summary>Liste d’achats par repère · une carte</summary>
		{#each shopping as [ref, count, part, note]}
			<div class="item">
				<strong>{ref}</strong><div>{part}<small>{note}</small></div><b>{count === '0' ? 'Non monté' : `× ${count}`}</b>
			</div>
		{/each}
	</details>
	<div class="actions">
		<a class="button" href="/pcb/MC-A.csv" download><Download size={16} />Liste CSV</a>
		<a class="text-link" href="https://www.digikey.ca/en/products/detail/microchip-technology/MCP1826S-3302E-AB/1635996">U1 chez DigiKey Canada</a>
		<a class="text-link" href="https://www.jst.com/wp-content/uploads/2021/01/eXH.pdf">Fiche JST-XH</a>
	</div>
	<h3>03 · Obtenir ton PCB nu</h3>
	<p>Ouvre les sources dans KiCad 10 pour relire la carte. Le ZIP Gerber contient les 7 couches de fabrication et les 2 fichiers de perçage. Ouvre-le d’abord dans la visionneuse Gerber de KiCad. Contrôle la découpe de l’antenne, les quatre trous M3 et l’alignement des perçages sur les pastilles.</p>
	<div class="actions">
		<a class="button" href="/pcb/MC-A-sources.zip" download><Download size={16} />KiCad + OpenSCAD</a>
		<a class="button" href="/pcb/MC-A-schema.pdf">Schéma électrique</a>
		<a class="button" href="/pcb/MC-A-gerbers-prototype.zip" download><Download size={16} />Gerber + perçages</a>
	</div>
	<div class="summary">
		<strong>{remaining || missing || different ? 'Commande en attente' : 'Contrôles déclarés · devis du prototype seulement'}</strong>
		<p>{remaining} contrôle(s) à faire. {missing || different ? 'Cotes à confirmer.' : ''} Aucun achat automatique.</p>
		{@render tasks(before)}
	</div>
	<p>Après vérification, charge uniquement le ZIP Gerber chez un fabricant comme <a class="text-link" href="https://jlcpcb.com/help/article/how-to-generate-gerber-and-drill-files-in-kicad-9">JLCPCB <ExternalLink size={13} class="inline" /></a>. Demande un PCB nu, FR-4, 2 couches, 1,6 mm, cuivre 1 oz, vernis vert, sérigraphie blanche, finition sans plomb, sans pochoir ni assemblage. Si l’aperçu n’affiche pas 96 × 60 mm ou perd l’encoche, arrête. Compare le total livré à Montréal pour le plus petit lot. Monte un seul exemplaire.</p>

	<h3>04 · Souder, du plus bas au plus haut</h3>
	<div class="pair">
		<a href="#pcb-equipe" class="preview dotted"><img loading="lazy" src="/esp32-equipe.webp" width="2100" height="1449" alt="Carte équipée avec les prises XH, le régulateur et l’ESP32 sur supports" /><span>Voir les deux faces en 3D</span></a>
		<ol>
			<li>Travaille hors tension avec extraction et lunettes. Avant de souder, présente toutes les pièces à sec. Laisse J11 vide.</li>
			<li>R1 : 100 kΩ entre SD et GND si le micro n’a pas ce rappel. Laisse R2 et R3 vides par défaut. Les rappels I²C des modules se mettent en parallèle.</li>
			<li>Place C1–C4 sans polarité puis J10 sans cavalier. Oriente les prises J3–J9 suivant la sérigraphie. Pointe un contact, vérifie la position et termine par le dessous.</li>
			<li>Aligne les deux supports de 19 contacts à l’aide du DevKit hors tension. Pointe leurs extrémités, laisse refroidir, retire le DevKit sans tordre les pattes, puis soude les autres contacts.</li>
			<li>U1 : languette métallique vers le haut du dessin, côté antenne. C5 : bande négative côté J7, patte positive sur le +. Inspecte chaque joint à la loupe.</li>
		</ol>
	</div>
	<p><a class="text-link" href="/outillage/">Préparer l’atelier de soudure</a> · Si les modules portent déjà des barrettes, utilise des embouts femelles isolés côté capteur ou un adaptateur adapté. Ne dessoude pas les capteurs pour les faire ressembler au rendu.</p>

	<h3>05 · Préparer et vérifier les faisceaux</h3>
	<p>Lis les prises côté composants, encoche en haut. <strong>Contact 1 à gauche, pastille carrée.</strong> Les positions ci-dessous sont celles du PCB, pas celles du module. Vérifie au bip, câble débranché, chaque contact jusqu’à sa destination. Étiquette les deux extrémités.</p>
	{#each cables as [ref, name, pins, note]}
		<div class="item cable"><strong>{ref} · {name}</strong><div><code>{pins}</code><small>{note}</small></div></div>
	{/each}
	<p>Ne suis pas la couleur des fils. Sur J4 et J8, la cinquième position n’est pas raccordée. Les trois prises I²C sont interchangeables. Garde leurs fils courts et vérifie que SDA et SCL au repos sont tirées vers 3,3 V, jamais 5 V.</p>

	<h3>06 · Premier démarrage contrôlé</h3>
	<div class="summary">
		<strong>Une seule alimentation. Jamais USB + J9.</strong>
		<p>Pour flasher, retire le DevKit de la MC-A et utilise son USB seul. Pour fonctionner, retire l’USB, installe la carte hors tension et alimente uniquement J9. Même sans le cavalier J10, les capteurs restent alimentés par J9. Ne branche aucun capteur tant que l’ESP32 est absent ou non alimenté.</p>
	</div>
	<ol>
		<li>Tout débranché, vérifie l’absence de court-circuit franc entre 5 V, 3,3 V et GND. Le bip transitoire de charge de C5 peut disparaître. Un bip persistant impose de contrôler les soudures.</li>
		<li>DevKit et capteurs retirés, J10 ouvert : vérifie d’abord la polarité du cordon seul. Alimente J9 en 5 V régulé, idéalement avec une alimentation de labo limitée à 100 mA pour ce test à vide.</li>
		<li>Multimètre en tension continue, cordons COM et V/Ω. Noir sur J11.2, rouge sur J11.3 puis J11.1 : vise 5 V puis 3,3 V. Contrôle aussi la première broche des prises. Si la tension s’effondre, si U1 chauffe à vide ou si les rails sont inversés, coupe tout.</li>
		<li>Coupe J9. Pose le cavalier J10, vérifie 5 V sur J1.19 sans DevKit, puis coupe à nouveau. Insère le DevKit déjà flashé, USB en bas. Reviens à une source 5 V / 2 A adaptée avant de tester le Wi-Fi.</li>
		<li>Coupe J9 entre chaque ajout. Teste J5, J6, J7, J3, J4, puis J8 en option. Reprends les critères des <a class="text-link" href="#etape-7">étapes 7 à 12</a>, mais branche sur la MC-A et utilise les journaux réseau, pas l’USB.</li>
	</ol>
	<p>Le <a class="text-link" href="https://sensirion.com/media/documents/E0F04247/631EF271/CD_DS_SCD40_SCD41_Datasheet_D1.pdf">SCD41</a> peut demander 205 mA en pointe. Son rail 3,3 V est fourni par U1, sans liaison avec la sortie 3V3 du DevKit. Le multimètre ne prouve pas que l’ondulation reste sous 30 mV crête à crête : fais-la contrôler à l’oscilloscope sur le module pendant les mesures et les transmissions Wi-Fi.</p>
	<h3>07 · Fermer et garder une trace</h3>
	<p>Essaie d’abord les supports et le passage du câble sur une petite impression. Fixe chaque module et le cordon, laisse l’entrée et la sortie du PMS5003 libres. Compare les mesures avec et sans couvercle au même endroit, puis surveille l’appareil 24 h dans Home Assistant avant de reproduire la carte.</p>
	<div class="actions"><a href="#boitier" class="button">Implantation 3D</a><a href="#boitier-eclate" class="button">Vue éclatée</a><a href="#etape-14" class="text-link">Calibration</a></div>
	<div class="fields">
		{#each fields.slice(4) as [id, label, placeholder]}
			<label>{label}<input type="text" {placeholder} bind:value={notes[id]} /></label>
		{/each}
	</div>
	{@render tasks(after)}
	<label class="observations">Observations, défauts et corrections<textarea rows="4" placeholder="Date, adresse du BME280, mesures, essais du radar, modifications à prévoir…" bind:value={notes.observations}></textarea></label>
	<div class="actions">
		<button class="button primary" type="button" onclick={exportNotes}><Download size={16} />Exporter le carnet</button>
		<small>{storage === 'memory' ? 'Stockage indisponible. Exporte avant de quitter.' : 'Carnet local à ce navigateur. Exporte-le avant de changer de pièce ou d’appareil.'}</small>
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
