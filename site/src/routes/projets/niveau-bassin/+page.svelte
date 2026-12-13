<script lang="ts">
	import { onMount } from 'svelte';
	import { Antenna, ArrowRight, Battery, Bell, Box, CircuitBoard, ClipboardList, CodeXml, Cpu, Download, House, MapPin, Mountain, Package, Radio, Ruler, Waves, Wifi, Zap } from '@lucide/svelte';
	import Guide from '$lib/components/Guide.svelte';
	import MeasureLevel from '$lib/components/MeasureLevel.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import ElevationProfile from '$lib/components/ElevationProfile.svelte';
	import SolarChart from '$lib/components/SolarChart.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import Station from '$lib/components/Station.svelte';
	import PondBuild from '$lib/components/PondBuild.svelte';
	import PondFirmware from '$lib/components/PondFirmware.svelte';
	import { station, stationAnchors, stationImage } from '$lib/data/station';
	import { solarInputs, winter } from '$lib/data/solar';
	import { BASSIN_BOM, BASSIN_OPEN_QUESTIONS as questions, BASSIN_SCENARIOS as scenarios, BASSIN_TUTORIAL as steps, computeBassinScenarioTotal, type BassinScenarioId } from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';
	import orthoImg from '../../../../../projects/niveau-bassin/assets/terrain/ortho.jpg';

	const sections = [
		{ id: 'terrain', label: 'Terrain', icon: Mountain },
		{ id: 'achats', label: 'Matériel', icon: Package },
		{ id: 'comparatifs', label: 'Autonomie', icon: Battery },
		{ id: 'questions', label: 'Carnet', icon: ClipboardList },
		{ id: 'montage', label: 'Vue 3D', icon: Box, anchors: stationAnchors },
		{ id: 'fabrication', label: 'PCB', icon: CircuitBoard },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml }
	];
	const diagrams = [
		{
			nodes: [{ icon: Waves, label: 'Bassin', value: 'Émetteur' }, { icon: Radio, label: 'LoRa 868 MHz', value: '209 m · cap 73°' }, { icon: House, label: 'Maison', value: 'Récepteur' }],
			caption: 'Les deux cartes communiquent directement, sans Wi-Fi au bassin.'
		},
		{
			nodes: [{ icon: Waves, label: 'A02YYUW', value: 'Distance en mm' }, { icon: Cpu, label: 'Heltec V3', value: 'Médiane sur 3 lectures' }, { icon: Antenna, label: 'SX1262', value: 'Émission puis veille' }],
			caption: 'Principe à valider : alimentation commutée Vext, masse commune et liaison UART.'
		},
		{
			nodes: [{ icon: Battery, label: 'Source USB', value: '5 V' }, { icon: Zap, label: 'Compteur', value: 'Wh sur 24 h' }, { icon: Cpu, label: 'Émetteur', value: 'Profil solaire' }],
			caption: 'Mesure sur USB seul pour le premier essai, sans alimentation extérieure.'
		},
		{
			nodes: [{ icon: Radio, label: 'LoRa', value: 'Trame radio' }, { icon: Cpu, label: 'ESPHome', value: 'Contrôle du message' }, { icon: Wifi, label: 'Wi-Fi', value: 'Réseau de la maison' }],
			caption: 'Le récepteur garde sa propre alimentation USB 5 V.'
		},
		{
			nodes: [{ icon: Ruler, label: 'Distance', value: '550 mm = 55 cm' }, { icon: Waves, label: 'Hauteur', value: '160 − 55 = 105 cm' }, { icon: Bell, label: 'Alerte', value: 'Selon les seuils' }],
			caption: 'Exemple uniquement. Une hauteur en pourcentage ne donne pas le volume d’un bassin irrégulier.'
		},
		{
			nodes: [{ icon: Zap, label: 'Panneau', value: '5 W · 40° sud' }, { icon: Battery, label: 'AxON V50', value: '48 Wh' }, { icon: Cpu, label: 'Heltec', value: '5 V régulés' }],
			caption: 'La protection thermique agit sans Wi-Fi ni logiciel. Aucun pack supplémentaire dans la station.'
		}
	];
	const radioOptions = [
		['LoRa point à point', 'Piste retenue : deux cartes SX1262 et aucune passerelle intermédiaire.'],
		['LoRaWAN', 'Couverture à vérifier ou passerelle locale à ajouter.'],
		['Wi-Fi et ESP-NOW', 'Consommation élevée et propagation incertaine à travers les arbres.'],
		['Zigbee et Thread', 'Pas de prise pour des répéteurs entre les deux sites.'],
		['4G et LTE-M', 'Couverture au bassin non testée et abonnement à prévoir.']
	];
	const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;
	let scenario = $state<BassinScenarioId>('A2');
	const active = $derived(scenarios.find(s => s.id === scenario)!);
	const items = $derived(BASSIN_BOM.filter(item => item.qtyByScenario[scenario]));
	const itemIds = $derived(items.map(i => i.id));
	const questionIds = questions.map(q => q.id);
	const storage = 'hardware-bassin-notes-v1';
	let notes = $state<Record<string, string>>({});
	const illustrations = ['solaire', 'antenne', 'sonde', 'alimentation', 'maison', 'ferme', 'solaire'];
	const callouts = [
		{ name: '868 MHz', id: 'antenne', x: 531, y: 115, path: 'M531 115L591 55H704', left: 68, top: 2 },
		{ name: 'Heltec V3', id: 'carte', x: 447, y: 294, path: 'M447 294H583L650 227H795', left: 74, top: 30 },
		{ name: 'M8 · 5 V', id: 'alimentation', x: 128, y: 475, path: 'M128 475L72 419V377', left: 1, top: 55 },
		{ name: 'A02YYUW', id: 'sonde', x: 707, y: 448, path: 'M707 448L757 398H861', left: 84, top: 58 },
		{ name: 'Platine PETG', id: 'platine', x: 272, y: 208, path: 'M272 208L176 112H42', left: 5, top: 11 }
	];
	const solar = $derived(winter(notes));
	const wh = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' Wh';
	const cadenceMin = $derived(Number(notes.cadence ?? 15));
	const batteryCount = $derived(Number(notes.pack ?? 2));
	const sleep = $derived(notes.sleep === '' ? undefined : Number(notes.sleep ?? 40));
	const charge = $derived(Number((notes.charge ?? '0.033').replace(',', '.')));
	// Autonomy model from README: deep sleep ~40 µA (~0.96 mAh/day) + 0.033 mAh per wake/measure/TX cycle
	const cyclesPerDay = $derived(1440 / cadenceMin);
	const dailyMah = $derived(sleep !== undefined && sleep >= 0 && charge > 0 && notes.charge !== '' ? sleep * 24 / 1000 + cyclesPerDay * charge : 0);
	const theoreticalDays = $derived(dailyMah ? batteryCount * 3400 / dailyMah : 0);
	const practicalMonths = $derived(theoreticalDays * 0.65 / 30.4);
	const trials = ['Sec · SF9', 'Après pluie · SF9', 'Sec · SF10', 'Après pluie · SF10'];
	const fields = ['Lieu et hauteur', 'Envoyés', 'Reçus', 'RSSI / SNR', 'Pertes consécutives'];
	const keys = [...questionIds, ...solarInputs.map(f => f.id), 'cadence', 'pack', 'sleep', 'charge', 'fond', 'plein', 'bas', 'haut',
		...trials.flatMap((_, i) => fields.map((_, j) => `trial-${i}-${j}`))];
	function rate(i: number) {
		const sent = Number(notes[`trial-${i}-1`]);
		const received = Number(notes[`trial-${i}-2`]);
		if (!notes[`trial-${i}-1`]?.trim() || !notes[`trial-${i}-2`]?.trim()) return 'À mesurer';
		if (![sent, received].every(Number.isInteger) || sent < 1 || received < 0 || received > sent) return 'Vérifie les compteurs';
		return `${(received * 100 / sent).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % reçus · ${sent-received} perdu(s)`;
	}
	function download() {
		const lines = [
			`Bassin LoRa · NB-A · ${new Date().toLocaleString('fr-FR')}`,
			...questions.map(q => `[${checklist.isChecked(q.id) ? 'x' : ' '}] ${q.title} : ${notes[q.id] ?? ''}`),
			...trials.map((title, i) => [title, rate(i), ...fields.map((f, j) => `${f} : ${notes[`trial-${i}-${j}`] ?? ''}`)].join(' · ')),
			`Fond / plein (mm) : ${notes.fond ?? '—'} / ${notes.plein ?? '—'} ; bas / haut (cm) : ${notes.bas ?? '—'} / ${notes.haut ?? '—'}`,
			`C sans panneau : ${cadenceMin} min · ${batteryCount * 3400} mAh · ${sleep ?? '—'} µA · ${charge || '—'} mAh/cycle · ${dailyMah ? dailyMah.toFixed(2) : '—'} mAh/j`,
			'A2 · simulation décembre · AxON 5 W / 48 Wh · sud 40°',
			...solarInputs.map(f => `${f.name} : ${notes[f.id] ?? f.initial + ' (hypothèse)'}`),
			solar ? `Besoin : ${wh(solar.usage)}/j · réserve : ${solar.days} j · bilan mensuel : ${wh(solar.balance)}` : 'Paramètres à corriger'
		];
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
		link.download = 'NB-A-carnet.txt';
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}
	let saved = $state(true);
	onMount(() => {
		try {
			const data = JSON.parse(localStorage.getItem(storage) ?? '{}');
			for (const id of keys) if (typeof data?.[id] === 'string') notes[id] = data[id];
		} catch { saved = false; }
	});
	function record(id: string, value: string) {
		notes[id] = value;
		try {
			localStorage.setItem(storage, JSON.stringify(notes));
			saved = true;
		} catch { saved = false; }
	}
</script>

<svelte:head>
	<title>Niveau du bassin sur site — Hardware Journey</title>
</svelte:head>

<!-- Hero -->
<Guide {steps} {sections} title="Niveau du" accent="bassin" eyebrow="Station NB-A · Conception"
	description="Prépare le coffret à Montréal et installe-le sur site. Le kit solaire de 5 W alimente la sonde et la radio LoRa qui transmet le niveau à la maison, à 209 m."
	facts={[{ icon: MapPin, label: 'LoRa' }, { icon: Radio, label: 'LoRa 868 MHz' }]}
	image={stationImage('alimentation')} alt="Coffret NB-A ouvert, fiche M8 à gauche, antenne LoRa en haut et sonde A02YYUW à droite"
	completion="Parcours terminé. Conserve les mesures de référence et surveille les premières semaines de fonctionnement.">
	{#snippet annotations()}
		{#each callouts as point}
			<a class="callout" href="#{point.id}" style:left="{point.left}%" style:top="{point.top}%">{point.name}</a>
			<svg viewBox="0 0 900 600" aria-hidden="true">
				<path d={point.path} stroke="currentColor" stroke-width="1.6" fill="none" />
				<circle cx={point.x} cy={point.y} r="7" stroke="white" stroke-width="2" fill="var(--accent)" />
			</svg>
		{/each}
	{/snippet}
	<!-- Step-by-step prototyping tutorial -->
	{#snippet visual(step)}
		{@const view = station.find(item => item.id === illustrations[step.number-1])!}
		<a class="station-link dotted" href="#{view.id}">
			<img src={stationImage(view.id)} alt={view.detail} width="1950" height="1300" />
			<span><Box size={16} />{view.title} · Explorer en 3D</span>
		</a>
		{#if step.number === 1}
			<MeasureLevel />
		{:else}
			<FlowDiagram {...diagrams[step.number - 2]} />
		{/if}
		<div class="mt-4 flex flex-wrap gap-4 text-sm">
			<a class="text-link" href="#eclate">Vue éclatée</a>
			<a class="text-link" href="#solaire">Station installée</a>
			{#if step.number >= 2}<a class="text-link" href="#firmware">Firmware et étalonnage</a>{/if}
			{#if [3, 6, 7].includes(step.number)}<a class="text-link" href="#fabrication">Câblage et fabrication</a>{/if}
			{#if [1, 6, 7].includes(step.number)}
				<a class="text-link" href="#questions">Ouvrir le carnet de terrain</a>
			{/if}
			{#if step.number <= 2}
				<a class="text-link" href="#terrain">Simuler la hauteur des antennes</a>
			{:else if step.number === 3}
				<a class="text-link" href="#achats">Comparer les quatre scénarios</a>
			{:else if step.number === 4 || step.number === 7}
				<a class="text-link" href="#comparatifs">Calculer l’autonomie avec ma mesure</a>
			{/if}
		</div>
	{/snippet}
	{#snippet children(section)}
		<div class="reference space-y-6">
			{#if !saved}<p role="alert">Stockage local indisponible. Exporte le carnet avant de quitter.</p>{/if}
			{#if section === 'montage'}
				<Station />
			{:else if section === 'fabrication'}
				<PondBuild />
			{:else if section === 'firmware'}
				<PondFirmware {notes} {record} />
			{:else if section === 'terrain'}
				<!-- Interactive Elevation Profile -->
				<section class="panel sheet space-y-5">
					<h2 class="title">Du bassin à la maison</h2>
					<p>Déplace les curseurs pour voir si le relief coupe le trajet direct. Le modèle IGN ne tient pas compte de la hauteur des arbres. Une ligne dégagée ne garantit pas la réception.</p>
					<ElevationProfile />
				</section>
				<!-- Orthophoto + Link budget & HA integration -->
				<section class="panel sheet grid gap-6 lg:grid-cols-2">
					<figure>
						<a href={orthoImg} target="_blank" rel="noreferrer"><img src={orthoImg} width="1200" height="700" alt="Orthophoto IGN : hameau à gauche, bois puis prairie à droite. Ouvrir en grand." class="rounded-xl" /></a>
						<figcaption class="meta mt-3">Orthophoto IGN · Maison : [lat] / [lon] · Bassin : [lat] / [lon]. Sélectionne l’image pour l’agrandir.</figcaption>
					</figure>
					<div class="space-y-3">
						<h3>Ce que le relief change</h3>
						<p>Le bassin est 26,7 m plus haut. Une bande boisée occupe les 80 à 100 premiers mètres depuis la maison. À 868 MHz, le rayon de la première zone de Fresnel atteint environ 4,2 m à mi-chemin.</p>
						<p>À 2 m de chaque côté, le relief dépasse la ligne de 3,66 m vers 125 m. En laissant l’autre antenne à 2 m, il faudrait environ 8,1 m côté bassin ou 11,2 m côté maison pour frôler le seul relief échantillonné. Ce ne sont pas des hauteurs de pose recommandées.</p>
						<p>À 10 dBm, les 78 dB de perte en espace libre donnent environ −68 dBm avant gains, câbles et obstacles. La forêt et la diffraction rendent une prédiction incertaine. Compare plusieurs emplacements accessibles avant d’envisager un mât.</p>
						<a href="#etape-2" class="text-link">Préparer le test radio</a>
					</div>
				</section>
				<section class="panel sheet">
					<h3 class="mb-4">Choisir la technologie radio</h3>
					{#each radioOptions as option}
						<div class="row grid gap-2 sm:grid-cols-[200px_1fr]"><strong>{option[0]}</strong><span>{option[1]}</span></div>
					{/each}
				</section>
			{:else if section === 'achats'}
				<section class="panel sheet">
					<span class="label-mono text-[var(--accent-text)]">Montréal · $ CA avant taxes</span>
					<h2 class="title mt-1">Quel coffret pour la platine ?</h2>
					<div class="grid gap-5 mt-4 md:grid-cols-2">
						<div>
							<a href="#alimentation-ivoire" class="station-link dotted">
								<img src={stationImage('alimentation-ivoire')} width="1950" height="1300" alt="Platine de 128 × 90 mm dans le coffret ivoire" />
								<span><Box size={16} />Addison · 180 × 125 × 66 mm</span>
							</a>
							<p class="mt-3"><strong>16,98 $ en retrait.</strong> <a class="text-link" href="https://addison-electronique.com/fr/boitier-en-plastique-abs-etanche-180-x-125-x-66-mm-ivoire.html">PUREVOLT 11-34</a> à 10,99 $ et <a class="text-link" href="https://addison-electronique.com/fr/presse-etoupe-en-nylon-pour-cables-de-3-a-6-5-mm-ip68-paquet-de-4-1.html">4 REDLINK</a> à 5,99 $. Volume utile annoncé : 170 × 114 × 57 mm, hors contraintes des plots.</p>
						</div>
						<div>
							<a href="#alimentation" class="station-link dotted">
								<img src={stationImage('alimentation')} width="1950" height="1300" alt="Même platine dans le coffret noir" />
								<span><Box size={16} />AliExpress · 150 × 110 × 70 mm</span>
							</a>
							<p class="mt-3"><strong>22,64 $ livré.</strong> <a class="text-link" href="https://www.aliexpress.com/item/1005013520647831.html">Coffret noir</a> à 5,19 $ et 17,45 $ de port. Les presse-étoupes figurent sur l’annonce ; vérifie leur plage de serrage et le fond disponible à réception.</p>
						</div>
					</div>
					<p class="meta mt-4">Économie indicative : 5,66 $ si les deux gaines font 3 à 6,5 mm et si les fiches passent. Prix et stock à revérifier. Traversée SMA étanche à prévoir dans les deux cas. Ces options remplacent le coffret du comparatif en euros.</p>
					<details class="mt-4">
						<summary class="font-bold">ABRA et composants à acheter séparément</summary>
						<p class="mt-3"><a class="text-link" href="https://abra-electronics.com/montreal-store.html">ABRA · 5465, chemin de la Côte-de-Liesse</a> : <a class="text-link" href="https://abra-electronics.com/wire-cable-accessories/power-cords-plugs/cg-pg7-b-pg7-ip68-waterproof-nylon-plastic-cable-gland-connector.html">PG7 à l’unité</a> pour gaines de 3,5 à 6 mm (1,09 $ US) et <a class="text-link" href="https://abra-electronics.com/passive-components/resistors/1-4-watt-carbon-film-5/r1-4-1k-1-4-watt-1k-ohm-resistor-r1-4-1k.html">1 kΩ ¼ W</a> (0,07 $ US, minimum 10). Confirme le prix en dollars canadiens avant le déplacement.</p>
						<p class="mt-3">Pour la NB-A, demande le <a class="text-link" href="https://www.digikey.ca/en/products/detail/phoenix-contact/1715747/260633">bornier 1715747</a> et le <a class="text-link" href="https://www.digikey.ca/en/products/detail/kyocera-avx/SR215C104KAR/936830">100 nF X7R SR215C104KAR</a>. Disponibilité locale non confirmée. Chez DigiKey, regroupe les achats pour amortir les <a class="text-link" href="https://www.digikey.ca/en/help-support/delivery-information/delivery-time-and-cost">frais de livraison</a>.</p>
					</details>
				</section>
				<!-- Scenarios & Interactive BOM -->
				<section class="panel sheet">
					<h2 class="title">Choisir le matériel</h2>
					<p class="lead">Objectif A2 : recharger sur place. Teste les radios et l’ensoleillement avant d’acheter le kit. <a class="text-link" href="#fabrication">Câblage et pièces du PCB</a>.</p>
					<div class="options">
						{#each scenarios as choice}
							<button class="button" type="button" aria-pressed={choice === active} onclick={() => scenario = choice.id}>
								{choice.id} · {choice.name.split(' — ')[1]} · {eur(computeBassinScenarioTotal(choice.id))}{choice.id === 'A2' ? ' + kit' : ''}
							</button>
						{/each}
					</div>
					<!-- Active scenario pros/cons -->
					<h3>{active.badge ?? active.name}</h3>
					<p class="mt-2">{active.summary}</p>
					<div class="mt-5 grid gap-6 sm:grid-cols-2">
						{#each [active.pros, active.cons] as group, i}
							<div>
								<strong>{i === 0 ? 'Points forts' : 'Contraintes'}</strong>
								<ul class="mt-2 list-disc space-y-2 pl-5 text-[15px]">{#each group as line}<li>{line}</li>{/each}</ul>
							</div>
						{/each}
					</div>
					{#if scenario === 'A2'}
						<p class="mt-4"><a href="#comparatifs" class="text-link">Simuler la réserve d’hiver</a> · <a href="#alimentation" class="text-link">Voir le coffret sans batterie interne</a></p>
					{:else if scenario !== 'C'}
						<p class="mt-4 font-bold text-[var(--accent-text)]">Comparaison uniquement. Le CN3791 seul ne protège pas contre la charge à froid. Ne pas installer tel quel.</p>
					{/if}
					<!-- BOM summary bar -->
					<div class="summary flex flex-wrap items-center justify-between gap-3">
						<span class="price">{eur(computeBassinScenarioTotal(scenario))} TTC</span>
						{#if scenario === 'A2'}<strong>+ kit à 147 $ US hors frais</strong>{/if}
						<span>{checklist.countChecked(itemIds)} / {items.length} articles prêts</span>
						{#if checklist.countChecked(itemIds)}<button type="button" class="text-link" onclick={() => checklist.resetKeys(itemIds)}>Tout décocher</button>{/if}
					</div>
					<p class="meta mb-4">Sous-total indicatif des lignes en euros. Port renseigné inclus une fois par ligne. Pièces à chiffrer, PCB et mât non inclus. Pour le kit, confirmer port, TVA et disponibilité en France.</p>
					<!-- BOM Table -->
					{#each items as item (item.id)}
						{@const qty = item.qtyByScenario[scenario]!}
						<div class="row grid grid-cols-[auto_1fr] gap-4 sm:grid-cols-[auto_1fr_auto]">
							<input type="checkbox" aria-label={item.name} checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} />
							<div>
								{#if item.url}<a class="font-bold text-[var(--ink)] hover:underline" href={item.url} target="_blank" rel="noreferrer">{item.name} ↗</a>{:else}<strong>{item.name}</strong>{/if}
								<p>{item.role}</p>
								{#if item.notes}<p class="meta mt-1">{item.notes}</p>{/if}
								{#if item.status === 'unverified'}<span class="text-sm text-[var(--accent-text)]">Référence à confirmer</span>{/if}
							</div>
							<div class="col-start-2 sm:col-start-3 sm:text-right">
								<div class="price">{item.unitPrice === null ? 'À chiffrer' : eur(qty * item.unitPrice + (item.shipping ?? 0))}</div>
								<div class="meta">× {qty}{item.shipping ? ` · port ${eur(item.shipping)}` : ''}</div>
							</div>
						</div>
					{/each}
				</section>
			{:else if section === 'comparatifs'}
				<section class="panel sheet">
					<h2 class="title">Le solaire passera-t-il l’hiver ?</h2>
					<p class="lead">A2 · AxON 5 W et batterie de 48 Wh. Remplace les exemples par tes relevés. Mets 100 % pour un panneau dégagé, 25 % si les arbres bloquent trois quarts de l’énergie. Le gel et la neige peuvent empêcher toute recharge pendant plusieurs jours.</p>
					<div class="trial solar">
						{#each solarInputs as field}
							<label>{field.name}<input inputmode="decimal" value={notes[field.id] ?? field.initial} oninput={e => record(field.id, e.currentTarget.value)} /></label>
						{/each}
					</div>
					<div class="summary" aria-live="polite">
						{#if solar}
							<div class="grid gap-3 sm:grid-cols-3">
								<div>Besoin quotidien<div class="price">{wh(solar.usage)}</div></div>
								<div>Apport par jour de recharge<div class="price">{wh(solar.harvest)}</div></div>
								<div>Réserve sans recharge<div class="price">{solar.days} jours</div></div>
							</div>
							<p class="mt-4"><strong>Décembre : {wh(solar.balance)} de bilan théorique.</strong>
								{#if solar.blocked > solar.days}
									La réserve prévue ne couvre pas cette coupure, même en partant à pleine charge.
								{:else if solar.balance <= 0}
									Apport insuffisant ou sans marge. Cherche une exposition plus dégagée.
								{:else}
									Le bilan est positif dans cette simulation, pas une garantie sur site.
								{/if}
								{#if solar.blocked > 0 && solar.recovery !== null && solar.days >= solar.blocked}
									Après la coupure, environ {solar.recovery} jour(s) de recharge seraient nécessaires pour rattraper le déficit.
								{/if}
							</p>
						{:else}
							Vérifie les valeurs : de 0,001 à 240 Wh, de 0 à 100 % et de 0 à 31 jours entiers.
						{/if}
					</div>
					<p>Base PVGIS de décembre à 40° : 3,55 heures de plein soleil équivalent par jour, avant ombre locale. Hypothèses : 50 % de rendement jusqu’au stockage, 85 % à la sortie, <a class="text-link" href="https://docs.voltaicsystems.com/usb-battery-packs/">26 mW de veille V50</a> et 35 % de capacité réservée. Le surplus n’est pas stockable au-delà de 48 Wh.</p>
					<p class="meta mt-2">Ce calcul ne simule ni la météo jour par jour ni le vieillissement. L’orientation à 60° de l’ancienne étude ne correspond pas au support BK102. Charge uniquement de 0 à 45 °C ; la sortie peut se couper sous −15 °C.</p>
					<div class="options">
						<a class="button primary" href="#etape-4">Mesurer sur 24 h</a>
						<a class="button" href="#solaire">Voir la pose</a>
						<a class="button" href="#questions">Carnet et export</a>
					</div>
					<SolarChart />
				</section>
				<!-- Radio, sensors & autonomy calculator -->
				<section class="panel sheet">
					<!-- Interactive autonomy calculator -->
					<h2 class="title">C · Alternative sans solaire</h2>
					<p class="lead">Simulation indépendante, uniquement pour le pack branché sur JP1. Mesure le courant en série côté batterie, USB et solaire absents. Débranche avant de changer de calibre. Ne place jamais l’ampèremètre entre les bornes du pack.</p>
					<h3 class="mt-6">Une mesure toutes les…</h3>
					<div class="options">
						{#each [5, 15, 30, 60] as minutes}
							<button type="button" class="button" aria-pressed={cadenceMin === minutes} onclick={() => record('cadence', String(minutes))}>{minutes} min</button>
						{/each}
					</div>
					<h3>Capacité du pack 1S</h3>
					<div class="options">
						{#each [1, 2] as n}
							<button type="button" class="button" aria-pressed={batteryCount === n} onclick={() => record('pack', String(n))}>{n * 3400} mAh · {n === 1 ? '1S' : '1S2P'}</button>
						{/each}
					</div>
					<label class="flex-wrap">Courant de veille (µA)<input class="w-28 rounded-lg border border-[var(--line)] px-3 py-1" type="number" min="0" step="any" value={sleep} oninput={e => record('sleep', e.currentTarget.value)} /></label>
					<label class="mt-3 flex-wrap">Charge par réveil (mAh)<input class="w-28 rounded-lg border border-[var(--line)] px-3 py-1" inputmode="decimal" value={notes.charge ?? '0,033'} oninput={e => record('charge', e.currentTarget.value)} /></label>
					<div class="summary grid gap-5 sm:grid-cols-3" aria-live="polite">
						{#if dailyMah > 0}
							<div>Consommation<div class="price">{dailyMah.toFixed(2).replace('.', ',')} mAh/j</div></div>
							<div>Durée théorique<div class="price">{Math.floor(theoreticalDays)} jours</div></div>
							<div>Avec 35 % de réserve<div class="price">{practicalMonths.toFixed(1).replace('.', ',')} mois</div></div>
						{:else}Indique une charge positive et un courant de veille positif ou nul.{/if}
					</div>
					<p class="meta">{cyclesPerDay} cycles par jour, plus la veille sur 24 h. Estimation, pas une durée garantie : ni vieillissement, ni autodécharge, ni pertes dues au froid ne sont modélisés. Le calculateur ne modifie pas le firmware.</p>
					<p class="mt-3">À 15 min et 0,033 mAh par réveil, le pack de 6 800 mAh avec 35 % de réserve tient environ 198 jours si la veille atteint 800 µA. Pour viser un an, reste sous 373 µA dans ces hypothèses. Mesure avant de choisir la fréquence d’entretien.</p>
					<a href="#ouvert" class="text-link mt-3 inline-block">Voir la version sur pack</a>
				</section>
				<!-- Solar chart -->
			{:else}
				<!-- Open questions checklist -->
				<section class="panel sheet">
					<h2 class="title">Carnet de terrain</h2>
					<p class="lead">Note tes observations et coche chaque point vérifié. Les réponses restent dans ce navigateur.</p>
					<div class="summary">{checklist.countChecked(questionIds)} / {questions.length} points vérifiés</div>
					<div class="flex flex-wrap gap-4 items-center">
						<button type="button" class="button primary" onclick={download}><Download size={16}/>Exporter le carnet</button>
						<a href="#firmware" class="text-link">Cotes et seuils</a>
					</div>
					<h3 class="mt-7">Essais sur 209 m</h3>
					<p>Garde la même session et compte au moins 20 numéros de suite, sans redémarrer. Exemple : de 12 à 31 inclus, 20 essais. Ne compte que les numéros distincts reçus. Note aussi les échecs TX. Confirme ensuite sur 24 h, à la cadence de pose.</p>
					{#each trials as trial, i}
						<fieldset class="row">
							<legend class="font-bold">{trial} · {rate(i)}</legend>
							<div class="trial">
								{#each fields as field, j}
									{@const id = `trial-${i}-${j}`}
									<label>{field}<input value={notes[id] ?? ''} inputmode={j === 0 || j === 3 ? 'text' : 'numeric'} oninput={e => record(id, e.currentTarget.value)} /></label>
								{/each}
							</div>
						</fieldset>
					{/each}
					<h3>Mesures et observations</h3>
					{#each questions as question}
						<div class="row space-y-3">
							<label><input type="checkbox" checked={checklist.isChecked(question.id)} onchange={() => checklist.toggle(question.id)} /><strong>{question.title}</strong></label>
							<p><RichText text={question.detail} /></p>
							<textarea aria-label="Notes : {question.title}" rows="2" placeholder="Mes observations…" class="w-full rounded-lg border border-[var(--line)] p-3" value={notes[question.id] ?? ''} oninput={event => record(question.id, event.currentTarget.value)}></textarea>
						</div>
					{/each}
					<a class="button primary" href="#etape-2">Préparer le test LoRa <ArrowRight size={16} /></a>
				</section>
			{/if}
		</div>
	{/snippet}
</Guide>

<style>
	.station-link { display: flex; gap: 8px; flex-direction: column; align-items: center; border: 1px solid var(--line); border-radius: 14px; padding: 12px; margin-top: 20px; }
	.station-link img { width: 100%; max-height: 300px; object-fit: contain; }
	.station-link span { display: flex; align-items: center; gap: 6px; color: var(--accent-text); font-weight: 750; font-size: 14px; }
	fieldset { min-width: 0; margin-top: 22px; }
	.trial { display: grid; grid-template-columns: 2fr 1fr 1fr 1.3fr 1.4fr; gap: 10px; }
	.solar { grid-template-columns: repeat(3, minmax(0,1fr)); }
	.trial label { min-width: 0; font-size: 14px; font-weight: 700; flex-direction: column; justify-content: end; }
	.trial input { width: 100%; min-width: 0; padding: 9px; border-radius: 8px; border: 1px solid var(--line); background: var(--subtle); font: 500 16px var(--font-sans); }
	@media (width < 820px) {
		.trial { grid-template-columns: repeat(2, minmax(0,1fr)); }
		.trial label:first-child { grid-column: 1/-1; }
	}
</style>
