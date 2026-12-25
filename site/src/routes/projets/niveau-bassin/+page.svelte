<script lang="ts">
	import { decimal, eur, language, t } from '$lib/stores/language.svelte';
	import { onMount } from 'svelte';
	import { Antenna, ArrowRight, Battery, Bell, Box, CircuitBoard, ClipboardList, CodeXml, Cpu, Download, House, MapPin, Mountain, Package, Radio, Ruler, Waves, Wifi, Zap } from '@lucide/svelte';
	import Guide from '$lib/components/Guide.svelte';
	import LoopLevel from '$lib/components/LoopLevel.svelte';
	import MeasureLevel from '$lib/components/MeasureLevel.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import ElevationProfile from '$lib/components/ElevationProfile.svelte';
	import SolarChart from '$lib/components/SolarChart.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import Station from '$lib/components/Station.svelte';
	import PondBuild from '$lib/components/PondBuild.svelte';
	import PondPressure from '$lib/components/PondPressure.svelte';
	import PondChoice from '$lib/components/PondChoice.svelte';
	import PondCells from '$lib/components/PondCells.svelte';
	import PondFirmware from '$lib/components/PondFirmware.svelte';
	import { station as stationByLanguage, stationAnchors } from '$lib/data/station';
	import { stationImage } from '$lib/data/stationImage';
	import { solarInputs as solarInputsByLanguage, winter } from '$lib/data/solar';
	import { BASSIN_BOM as BASSIN_BOMByLanguage, BASSIN_OPEN_QUESTIONS, BASSIN_SCENARIOS, BASSIN_TUTORIAL, BASSIN_TUTORIAL_B, BASSIN_TUTORIAL_C, BASSIN_TUTORIAL_R, computeBassinScenarioTotal, type BassinScenarioId } from '$lib/data/projects';
	import { runtime } from '$lib/data/cells';
	import { versions, type Version } from '$lib/data/solutions';
	import { checklist } from '$lib/stores/checklist.svelte';

	let notes = $state<Record<string, string>>({});
	const version = $derived(versions.find(id => id === notes.version) ?? 'B');
	const submerged = $derived(version === 'B' || version === 'R');
	const switches = $derived([
		[t('Mesure', 'Sensing'), submerged, [['B', t('Sonde immergée', 'Submerged probe')], ['A2', t('Ultrasons', 'Ultrasonic')]]],
		[t('Énergie', 'Power'), false, submerged
			? [['B', t('Piles AA', 'AA batteries')], ['R', t('AA rechargeables', 'Rechargeable AA')]]
			: [['A2', t('Solaire', 'Solar')], ['C', t('Pack 18650', '18650 pack')]]]
	] as [string, boolean, [Version, string][]][]);
	const station = $derived(stationByLanguage[language.current]);
	const solarInputs = $derived(solarInputsByLanguage[language.current]);
	const BASSIN_BOM = $derived(BASSIN_BOMByLanguage[language.current]);
	const questions = $derived(BASSIN_OPEN_QUESTIONS[language.current].filter(q => version === 'A2' || !['nb-q4', 'nb-q-solar'].includes(q.id)));
	const scenarios = $derived(BASSIN_SCENARIOS[language.current]);
	const steps = $derived({ B: BASSIN_TUTORIAL_B, R: BASSIN_TUTORIAL_R, A2: BASSIN_TUTORIAL, C: BASSIN_TUTORIAL_C }[version][language.current]);

	const sections = $derived([
		{ id: 'terrain', label: 'Terrain', icon: Mountain },
		{ id: 'achats', label: t('Matériel', 'Parts'), icon: Package, anchors: ['choix'] },
		{ id: 'comparatifs', label: t('Autonomie', 'Runtime'), icon: Battery },
		{ id: 'questions', label: t('Carnet', 'Notebook'), icon: ClipboardList },
		{ id: 'montage', label: t('Vue 3D', '3D view'), icon: Box, anchors: stationAnchors },
		{ id: 'fabrication', label: 'PCB', icon: CircuitBoard },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml }
	]);
	const diagrams = $derived([
		{
			nodes: [{ icon: Waves, label: t('Bassin', 'Pond'), value: t('Émetteur', 'Transmitter') }, { icon: Radio, label: 'LoRa 868 MHz', value: t('209 m · cap 73°', '209 m · bearing 73°') }, { icon: House, label: t('Maison', 'House'), value: t('Récepteur', 'Receiver') }],
			caption: t('Les deux cartes communiquent directement, sans Wi-Fi au bassin.', 'The boards communicate directly. No Wi-Fi is needed at the pond.')
		},
		{
			nodes: [{ icon: Waves, label: 'A02YYUW', value: t('Distance en mm', 'Distance in mm') }, { icon: Cpu, label: 'Heltec V3', value: t('Médiane sur 3 lectures', 'Median of 3 readings') }, { icon: Antenna, label: 'SX1262', value: t('Émission puis veille', 'Transmit, then sleep') }],
			caption: t('Principe à valider : alimentation commutée Vext, masse commune et liaison UART.', 'Design to test: switched Vext supply, common ground and UART link.')
		},
		{
			nodes: [{ icon: Battery, label: t('Source USB', 'USB supply'), value: '5 V' }, { icon: Zap, label: t('Compteur', 'Meter'), value: t('Wh sur 24 h', 'Wh over 24 h') }, { icon: Cpu, label: t('Émetteur', 'Transmitter'), value: t('Profil solaire', 'Solar profile') }],
			caption: t('Mesure sur USB seul pour le premier essai, sans alimentation extérieure.', 'Use only USB for the first measurement, with no external supply.')
		},
		{
			nodes: [{ icon: Radio, label: 'LoRa', value: t('Trame radio', 'Radio frame') }, { icon: Cpu, label: 'ESPHome', value: t('Contrôle du message', 'Validate message') }, { icon: Wifi, label: 'Wi-Fi', value: t('Réseau de la maison', 'Home network') }],
			caption: t('Le récepteur garde sa propre alimentation USB 5 V.', 'The receiver has its own 5 V USB supply.')
		},
		{
			nodes: [{ icon: Ruler, label: 'Distance', value: t('1 100 mm = 110 cm', '1,100 mm = 110 cm') }, { icon: Waves, label: t('Hauteur', 'Water level'), value: '160 − 110 = 50 cm' }, { icon: Bell, label: t('Alerte', 'Alert'), value: t('Selon les seuils', 'Based on thresholds') }],
			caption: t('Exemple avec les cotes estimées. Parois droites : 1 cm d’eau représente environ 220 L.', 'Example using the estimated dimensions. With straight walls, 1 cm of water is about 220 L.')
		},
		{
			nodes: [{ icon: Zap, label: t('Panneau', 'Panel'), value: t('5 W · 40° sud', '5 W · 40° south') }, { icon: Battery, label: 'AxON V50', value: '48 Wh' }, { icon: Cpu, label: 'Heltec', value: t('5 V régulés', 'Regulated 5 V') }],
			caption: t('La protection thermique agit sans Wi-Fi ni logiciel. Aucun pack supplémentaire dans la station.', 'Thermal protection works without Wi-Fi or software. No extra battery pack inside the station.')
		}
	]);
	const flow = $derived(submerged ? [
		diagrams[0],
		{
			nodes: [{ icon: Waves, label: t('Sonde', 'Probe'), value: '4–20 mA' }, { icon: CircuitBoard, label: 'NB-B', value: t('24 V, puis lecture', '24 V, then readout') }, { icon: Cpu, label: 'Heltec V3', value: t('Émission puis veille', 'Transmit, then sleep') }],
			caption: t('La boucle ne reste allumée que deux secondes par mesure.', 'The loop stays on for only two seconds per reading.')
		},
		{
			nodes: [{ icon: Battery, label: t('4 piles AA', '4 AA cells'), value: version === 'R' ? t('4,8 V', '4.8 V') : '6 V' }, { icon: Zap, label: t('Multimètre', 'Multimeter'), value: t('Veille en µA', 'Sleep in µA') }, { icon: Cpu, label: 'NB-B', value: t('Profil pression', 'Pressure profile') }],
			caption: t('Mesure la veille piles seules, USB débranché.', 'Measure sleep current on batteries only, with USB unplugged.')
		},
		diagrams[3],
		{
			nodes: [{ icon: Zap, label: t('Courant', 'Current'), value: '6,72 mA'.replace(',', t(',', '.')) }, { icon: Waves, label: t('Hauteur', 'Water level'), value: '26 + 34 = 60 cm' }, { icon: Bell, label: t('Alerte', 'Alert'), value: t('Selon la saison', 'Depends on the season') }],
			caption: t('Hauteur de la membrane, plus l’eau au-dessus d’elle : 12,5 cm par mA.', 'Diaphragm height plus the water above it: 12.5 cm per mA.')
		},
		{
			nodes: [{ icon: Waves, label: t('Printemps', 'Spring'), value: t('Remise en eau', 'Refill') }, { icon: Battery, label: version === 'R' ? t('Bloc rechargé', 'Charged pack') : t('Piles neuves', 'New batteries'), value: t('Deux fois par an', 'Twice a year') }, { icon: Bell, label: t('Automne', 'Autumn'), value: t('Vanne et Hivernage', 'Valve and winter mode') }],
			caption: t('Tout l’entretien se fait à ces deux moments.', 'These two services cover all the maintenance.')
		}
	] : version === 'C' ? diagrams.map((diagram, i) => ({
		2: {
			nodes: [{ icon: Battery, label: t('Pack 1S2P', '1S2P pack'), value: '6 800 mAh'.replace(' ', t(' ', ',')) }, { icon: Zap, label: t('Multimètre', 'Multimeter'), value: t('Veille en µA', 'Sleep in µA') }, { icon: Cpu, label: 'NB-A', value: t('Profil bassin', 'Pond profile') }],
			caption: t('Mesure la veille sur le pack seul, USB débranché.', 'Measure sleep current on the pack only, with USB unplugged.')
		},
		5: {
			nodes: [{ icon: Battery, label: 'Pack', value: '3,0–4,2 V'.replaceAll(',', t(',', '.')) }, { icon: Cpu, label: 'Heltec', value: t('Prise JP1', 'JP1 socket') }, { icon: House, label: t('Recharge', 'Charging'), value: t('À la maison', 'At home') }],
			caption: t('Un seul pack protégé, jamais en même temps que l’USB.', 'One protected pack, never at the same time as USB.')
		}
	}[i] ?? diagram)) : diagrams);
	const radioOptions = $derived([
		[t('LoRa point à point', 'Point-to-point LoRa'), t('Piste retenue : deux cartes SX1262 et aucune passerelle intermédiaire.', 'Selected design: two SX1262 boards and no intermediate gateway.')],
		['LoRaWAN', t('Couverture à vérifier ou passerelle locale à ajouter.', 'Check coverage or add a local gateway.')],
		[t('Wi-Fi et ESP-NOW', 'Wi-Fi and ESP-NOW'), t('Consommation élevée et propagation incertaine à travers les arbres.', 'High power consumption and unpredictable propagation through trees.')],
		[t('Zigbee et Thread', 'Zigbee and Thread'), t('Pas de prise pour des répéteurs entre les deux sites.', 'No outlets for repeaters between the two locations.')],
		[t('4G et LTE-M', '4G and LTE-M'), t('Couverture au bassin non testée et abonnement à prévoir.', 'Coverage at the pond is untested and a subscription is required.')]
	]);
	let scenario = $state<BassinScenarioId>('B');
	let parts = $state<HTMLElement>();
	$effect(() => { scenario = version; });
	const active = $derived(scenarios.find(s => s.id === scenario)!);
	const items = $derived(BASSIN_BOM.filter(item => item.qtyByScenario[scenario]));
	const itemIds = $derived(items.map(i => i.id));
	const questionIds = BASSIN_OPEN_QUESTIONS.fr.map(q => q.id);
	const storage = 'hardware-bassin-notes-v1';
	const illustrations = $derived(submerged
		? ['hivernage', 'antenne', 'carte-b', 'immergee', 'maison', 'coffret-b', 'station-b']
		: version === 'C' ? ['bassin', 'antenne', 'sonde', 'ouvert', 'maison', 'ferme', 'pose']
		: ['bassin', 'antenne', 'sonde', 'alimentation', 'maison', 'ferme', 'solaire']);
	const callouts = $derived(submerged ? [
		{ name: '868 MHz', id: 'antenne', x: 545, y: 82, path: 'M545 82L600 42H706', left: 68, top: 0 },
		{ name: t('Sonde 0–2 m', '0–2 m probe'), id: 'immergee', x: 662, y: 330, path: 'M662 330L752 286H874', left: 83, top: 39 },
		{ name: t('4 piles AA', '4 AA cells'), id: 'coffret-b', x: 300, y: 262, path: 'M300 262L170 306H118', left: 2, top: 48 },
		{ name: 'ADS1115', id: 'carte-b', x: 408, y: 246, path: 'M408 246L262 92H96', left: 10, top: 7 }
	] : version === 'C' ? [
		{ name: '868 MHz', id: 'antenne', x: 530, y: 110, path: 'M530 110L585 58H704', left: 68, top: 2 },
		{ name: 'Heltec V3', id: 'carte', x: 440, y: 312, path: 'M440 312H583L650 227H795', left: 74, top: 30 },
		{ name: t('Pack 1S2P', '1S2P pack'), id: 'ouvert', x: 262, y: 300, path: 'M262 300L160 336H112', left: 1, top: 53 },
		{ name: 'A02YYUW', id: 'sonde', x: 640, y: 446, path: 'M640 446L757 398H861', left: 84, top: 58 }
	] : [
		{ name: '868 MHz', id: 'antenne', x: 536, y: 98, path: 'M536 98L591 55H704', left: 68, top: 2 },
		{ name: 'Heltec V3', id: 'carte', x: 447, y: 299, path: 'M447 299H583L650 227H795', left: 74, top: 30 },
		{ name: 'M8 · 5 V', id: 'alimentation', x: 144, y: 479, path: 'M144 479L72 419V377', left: 1, top: 55 },
		{ name: 'A02YYUW', id: 'sonde', x: 669, y: 442, path: 'M669 442L757 398H861', left: 84, top: 58 },
		{ name: t('Platine PETG', 'PETG plate'), id: 'platine', x: 272, y: 208, path: 'M272 208L176 112H42', left: 5, top: 11 }
	]);
	const solar = $derived(winter(notes));
	const cells = $derived(runtime(notes, version === 'R' ? 'R' : 'B'));
	const wh = (n: number) => n.toLocaleString(t('fr-FR', 'en-GB'), { maximumFractionDigits: 2 }) + ' Wh';
	const cadenceMin = $derived(Number(notes.cadence ?? 15));
	const batteryCount = $derived(Number(notes.pack ?? 2));
	const sleep = $derived(notes.sleep === '' ? undefined : Number(notes.sleep ?? 40));
	const charge = $derived(Number((notes.charge ?? '0.033').replace(',', '.')));
	// Autonomy model from README: deep sleep ~40 µA (~0.96 mAh/day) + 0.033 mAh per wake/measure/TX cycle
	const cyclesPerDay = $derived(1440 / cadenceMin);
	const dailyMah = $derived(sleep !== undefined && sleep >= 0 && charge > 0 && notes.charge !== '' ? sleep * 24 / 1000 + cyclesPerDay * charge : 0);
	const theoreticalDays = $derived(dailyMah ? batteryCount * 3400 / dailyMah : 0);
	const practicalMonths = $derived(theoreticalDays * 0.65 / 30.4);
	const trials = $derived([t('Sec · SF9', 'Dry · SF9'), t('Après pluie · SF9', 'After rain · SF9'), t('Sec · SF10', 'Dry · SF10'), t('Après pluie · SF10', 'After rain · SF10')]);
	const fields = $derived([t('Lieu et hauteur', 'Location and height'), t('Envoyés', 'Sent'), t('Reçus', 'Received'), 'RSSI / SNR', t('Pertes consécutives', 'Consecutive losses')]);
	const keys = $derived([...questionIds, ...solarInputs.map(f => f.id), 'cadence', 'pack', 'sleep', 'charge', 'veille', 'rythme', 'version', 'fond', 'plein', 'sonde', 'trop', 'bas', 'haut', 'hiver',
		...trials.flatMap((_, i) => fields.map((_, j) => `trial-${i}-${j}`))]);
	function rate(i: number) {
		const sent = Number(notes[`trial-${i}-1`]);
		const received = Number(notes[`trial-${i}-2`]);
		if (!notes[`trial-${i}-1`]?.trim() || !notes[`trial-${i}-2`]?.trim()) return t('À mesurer', 'To measure');
		if (![sent, received].every(Number.isInteger) || sent < 1 || received < 0 || received > sent) return t('Vérifie les compteurs', 'Check the counters');
		const percent = (received * 100 / sent).toLocaleString(t('fr-FR', 'en-GB'), { maximumFractionDigits: 1 });
		return t(`${percent} % reçus · ${sent-received} perdu(s)`, `${percent}% received · ${sent-received} lost`);
	}
	function download() {
		const lines = [
			`${t('Station bassin', 'Pond station')} · NB-${submerged ? 'B' : 'A'} · ${new Date().toLocaleString(t('fr-FR', 'en-GB'))}`,
			...questions.map(q => `[${checklist.isChecked(q.id) ? 'x' : ' '}] ${q.title} : ${notes[q.id] ?? ''}`),
			...trials.map((title, i) => [title, rate(i), ...fields.map((f, j) => `${f} : ${notes[`trial-${i}-${j}`] ?? ''}`)].join(' · ')),
			`${submerged ? t('Membrane / trop-plein (cm) :', 'Diaphragm / overflow (cm):') : t('Fond / plein (mm) :', 'Bottom / overflow (mm):')} ${(submerged ? notes.sonde : notes.fond) ?? '—'} / ${(submerged ? notes.trop : notes.plein) ?? '—'} ; ${t('bas / haut (cm) :', 'low / high (cm):')} ${notes.bas ?? '—'} / ${notes.haut ?? '—'}`,
			`${t('Version :', 'Version:')} ${active.name}`,
			...(submerged ? [cells ? t(`Piles : veille ${cells.sleep} µA, une mesure toutes les ${cells.minutes} min, ${cells.days} jours`,
				`Batteries: ${cells.sleep} µA sleep current, one reading every ${cells.minutes} min, ${cells.days} days`) : t('Paramètres à corriger', 'Check the inputs')] : version === 'C' ? [
			`${t('Pack :', 'Pack:')} ${cadenceMin} min · ${batteryCount * 3400} mAh · ${sleep ?? '—'} µA · ${charge || '—'} mAh/cycle · ${dailyMah ? decimal(dailyMah, 2) : '—'} ${t('mAh/j', 'mAh/day')}`
			] : [
			t('Simulation décembre · AxON 5 W / 48 Wh · sud 40°', 'December simulation · AxON 5 W / 48 Wh · 40° south'),
			...solarInputs.map(f => `${f.name} : ${notes[f.id] ?? f.initial + t(' (hypothèse)', ' (assumption)')}`),
			solar ? t(`Besoin : ${wh(solar.usage)}/j · réserve : ${solar.days} j · bilan mensuel : ${wh(solar.balance)}`,
				`Demand: ${wh(solar.usage)}/day · reserve: ${solar.days} days · monthly balance: ${wh(solar.balance)}`) : t('Paramètres à corriger', 'Check the inputs')
			])
		];
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
		link.download = `NB-${submerged ? 'B' : 'A'}-${t('carnet', 'notebook')}.txt`;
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
	<title>{t('Niveau du bassin LoRa — Hardware Journey', 'LoRa pond level monitor — Hardware Journey')}</title>
	<meta name="description" content={t('Station LoRa de suivi du niveau d’eau : sonde immergée sur piles ou ultrasons, carte à souder et intégration Home Assistant.', 'LoRa water level monitor: battery-powered submerged probe or ultrasonic sensor, a board to solder and Home Assistant integration.')} />
</svelte:head>

<!-- Hero -->
<Guide {steps} {sections} title={t('Niveau du', 'Pond')} accent={t('bassin', 'level')} eyebrow={t(`Station NB-${submerged ? 'B' : 'A'} · Conception`, `NB-${submerged ? 'B' : 'A'} station · Design`)}
	description={submerged ? t('Station autonome LoRa 868 MHz, entretenue au printemps et à l’automne. Une sonde immergée mesure le niveau, quatre piles AA, jetables ou rechargeables, l’alimentent. La maison reçoit les relevés à 209 m.', 'A standalone 868 MHz LoRa station serviced in spring and autumn. A submerged probe measures the level and four AA cells, disposable or rechargeable, power it. The house receives the readings 209 m away.') : version === 'C' ? t('Station autonome LoRa 868 MHz alimentée par un pack 18650, sans panneau. La sonde à ultrasons mesure le niveau du bassin et transmet les relevés jusqu’à la maison, à 209 m.', 'A standalone 868 MHz LoRa station powered by an 18650 pack, with no panel. An ultrasonic sensor measures the water level and sends readings to the house, 209 m away.') : t('Station autonome LoRa 868 MHz alimentée par un kit solaire de 5 W. La sonde à ultrasons mesure le niveau du bassin et transmet les relevés jusqu’à la maison, à 209 m.', 'A standalone 868 MHz LoRa station powered by a 5 W solar kit. An ultrasonic sensor measures the water level and sends readings to the house, 209 m away.')}
	facts={[{ icon: MapPin, label: t('209 m · +26,7 m', '209 m · +26.7 m') }, { icon: Radio, label: 'LoRa 868 MHz' }]}
	image={stationImage(submerged ? 'coffret-b' : version === 'C' ? 'ouvert' : 'alimentation')} alt={submerged ? t('Coffret NB-B ouvert, sonde de niveau inox à droite, quatre piles AA à gauche et antenne LoRa en haut', 'Open NB-B enclosure, stainless level probe on the right, four AA cells on the left and LoRa antenna at the top') : version === 'C' ? t('Coffret NB-A ouvert, pack 18650 à gauche, antenne LoRa en haut et sonde A02YYUW à droite', 'Open NB-A enclosure, 18650 pack on the left, LoRa antenna at the top and A02YYUW probe on the right') : t('Coffret NB-A ouvert, fiche M8 à gauche, antenne LoRa en haut et sonde A02YYUW à droite', 'Open NB-A enclosure, M8 plug on the left, LoRa antenna at the top and A02YYUW probe on the right')}
	completion={t('Parcours terminé. Conserve les mesures de référence et surveille les premières semaines de fonctionnement.', 'Guide complete. Keep your reference measurements and monitor the station during its first few weeks.')}>
	{#snippet options()}
		<div class="versions">
			{#each switches as [name, probe, choices]}
				<span>{name}</span>
				<div role="group" aria-label={name}>
					{#each choices as [id, label], i}
						<button type="button" aria-pressed={probe || (i === 1 && name === switches[0][0]) ? submerged === (id === 'B') : version === id} onclick={() => record('version', id)}>{label}</button>
					{/each}
				</div>
			{/each}
			<a class="text-link" href="#choix">{t('Comparer les 4 versions', 'Compare all 4 versions')}</a>
		</div>
	{/snippet}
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
			<span><Box size={16} />{view.title} {t('· Explorer en 3D', '· Explore in 3D')}</span>
		</a>
		{#if step.number === 1}
			{#if submerged}<LoopLevel />{:else}<MeasureLevel />{/if}
		{:else}
			<FlowDiagram {...flow[step.number - 2]} />
		{/if}
		<div class="mt-4 flex flex-wrap gap-4 text-sm">
			{#if submerged}
				<a class="text-link" href="#hivernage">{t('Bassin ouvert l’hiver', 'Pond drained for winter')}</a>
			{:else}
				<a class="text-link" href="#eclate">{t('Vue éclatée', 'Exploded view')}</a>
			{/if}
			<a class="text-link" href={submerged ? '#station-b' : version === 'C' ? '#pose' : '#solaire'}>{t('Station installée', 'Installed station')}</a>
			{#if step.number >= 2}<a class="text-link" href="#firmware">{t('Firmware et étalonnage', 'Firmware and calibration')}</a>{/if}
			{#if [3, 6, 7].includes(step.number)}<a class="text-link" href="#fabrication">{t('Câblage et fabrication', 'Wiring and fabrication')}</a>{/if}
			{#if [1, 6, 7].includes(step.number)}
				<a class="text-link" href="#questions">{t('Ouvrir le carnet de terrain', 'Open the field notebook')}</a>
			{/if}
			{#if step.number <= 2}
				<a class="text-link" href="#terrain">{t('Simuler la hauteur des antennes', 'Simulate antenna heights')}</a>
			{:else if step.number === 3}
				<a class="text-link" href="#choix">{t('Comparer les quatre versions', 'Compare all four versions')}</a>
			{:else if step.number === 4 || step.number === 7}
				<a class="text-link" href="#comparatifs">{t('Calculer l’autonomie avec ma mesure', 'Calculate runtime from my reading')}</a>
			{/if}
		</div>
	{/snippet}
	{#snippet children(section)}
		<div class="reference space-y-6">
			{#if !saved}<p role="alert">{t('Stockage local indisponible. Exporte le carnet avant de quitter.', 'Local storage unavailable. Export the notebook before leaving.')}</p>{/if}
			{#if section === 'montage'}
				<Station version={submerged ? 'B' : 'A'} start={submerged ? 'coffret-b' : version === 'C' ? 'ouvert' : 'alimentation'} />
			{:else if section === 'fabrication'}
				{#if submerged}<PondPressure rechargeable={version === 'R'} />{:else}<PondBuild packed={version === 'C'} />{/if}
			{:else if section === 'firmware'}
				{#key version}<PondFirmware {notes} {record} {version} />{/key}
			{:else if section === 'terrain'}
				<!-- Interactive Elevation Profile -->
				<section class="panel sheet space-y-5">
					<h2 class="title">{t('Du bassin à la maison', 'From the pond to the house')}</h2>
					<p>{t('Déplace les curseurs pour voir où le relief coupe le trajet direct. Le LiDAR HD de l’IGN montre une butte que le modèle courant lisse, ainsi que la hauteur des arbres. Seul l’essai sur place dira si les messages passent.', 'Move the sliders to see where the terrain blocks the direct path. IGN LiDAR HD data shows a ridge that the standard model smooths out, as well as tree height. Only a field test will show whether messages get through.')}</p>
					<ElevationProfile />
				</section>
				<!-- Link budget & Fresnel notes -->
				<section class="panel sheet space-y-3">
					<h3>{t('Ce que le relief change', 'How terrain affects the link')}</h3>
					<p>{t('Le bassin est 26,7 m plus haut que la maison, à 209 m (cap 73° ENE). Depuis la maison, le trajet traverse un pré et quelques arbres, puis un bois de chênes entre 52 et 93 m, haut de 7 à 14 m. Un talus raide mène à une butte vers 110 m. Une lande à genêts la relie ensuite au bassin.', 'The pond is 26.7 m higher than the house and 209 m away (bearing 73° ENE). From the house, the path crosses a meadow with a few trees, then oak woodland between 52 and 93 m, with trees 7–14 m tall. A steep bank leads up to a ridge at about 110 m. Beyond it, broom heath stretches to the pond.')}</p>
					<p>{t('À 2 m de chaque côté, la butte dépasse la ligne directe de 7,9 m. Pour la frôler, il faudrait 15 m de mât au bassin ou 18,5 m à la maison, avec l’autre antenne à 2 m. Mieux vaut compter sur la diffraction que sur un mât.', 'With both antennas at 2 m, the ridge rises 7.9 m above the direct path. Just clearing it would take a 15 m mast at the pond or 18.5 m at the house, with the other antenna at 2 m. Relying on diffraction makes more sense than building a mast.')}</p>
					<p>{t('À 10 dBm, il reste environ −68 dBm après l’espace libre, puis −89 dBm après 21 dB de diffraction sur la butte. En SF9, une SX1262 décode jusque vers −129 dBm : environ 40 dB pour absorber le feuillage, les câbles et l’humidité. Le lien est plausible, pas acquis.', 'At 10 dBm, about −68 dBm remains after free-space loss, then −89 dBm after 21 dB of diffraction over the ridge. At SF9, an SX1262 can decode down to about −129 dBm. That leaves roughly 40 dB for foliage, cables and moisture. The link is plausible, not guaranteed.')}</p>
					<p>{t('Si l’essai échoue, la butte est l’endroit logique pour un relais : au-dessus du sol, elle est en vue des deux côtés, sans compter les arbres.', 'If the test fails, the ridge is the logical place for a relay. Ignoring trees, the ground does not block its view of either side.')}</p>
					<a href="#etape-2" class="text-link">{t('Préparer le test radio', 'Plan the radio test')}</a>
				</section>
				<section class="panel sheet">
					<h3 class="mb-4">{t('Choisir la technologie radio', 'Choose a radio technology')}</h3>
					{#each radioOptions as option}
						<div class="row grid gap-2 sm:grid-cols-[200px_1fr]"><strong>{option[0]}</strong><span>{option[1]}</span></div>
					{/each}
				</section>
			{:else if section === 'achats'}
				<PondChoice {version} choose={id => record('version', id)} compare={() => { scenario = 'A1'; parts?.scrollIntoView({ behavior: 'smooth' }); }} />
				<!-- Scenarios & Interactive BOM -->
				<section class="panel sheet" bind:this={parts}>
					<h2 class="title">{t('Pièces', 'Parts')} · {active.name}</h2>
					<p class="lead">{t('Achète d’abord les deux cartes radio, leurs antennes et les câbles d’antenne : environ 68 €. Ils servent à toutes les versions. Le reste attend l’essai radio et la mesure de la veille.', 'Buy the two radio boards, antennas and antenna cables first: about €68. Every version uses them. Everything else can wait for the radio test and the sleep current reading.')} <a class="text-link" href="#fabrication">{t('Câblage et pièces du PCB', 'PCB wiring and parts')}</a>.</p>
					{#if scenario === 'A1'}
						<p class="mt-4 font-bold text-[var(--accent-text)]">{t('Comparaison uniquement. Le CN3791 seul ne protège pas contre la charge à froid. Ne pas installer tel quel.', 'For comparison only. The CN3791 alone does not prevent charging in freezing conditions. Do not install as shown.')} <button type="button" class="text-link" onclick={() => scenario = version}>{t('Revenir à ma version', 'Back to my version')}</button></p>
					{/if}
					<!-- BOM summary bar -->
					<div class="summary flex flex-wrap items-center justify-between gap-3">
						<span class="price">{eur(computeBassinScenarioTotal(scenario))} {t('TTC', 'incl. tax')}</span>
						{#if scenario === 'A2'}<strong>{t('+ kit à 147 $ US hors frais', '+ US$147 kit before fees')}</strong>{/if}
						<span>{checklist.countChecked(itemIds)} / {items.length} {t('articles prêts', 'items ready')}</span>
						{#if checklist.countChecked(itemIds)}<button type="button" class="text-link" onclick={() => checklist.resetKeys(itemIds)}>{t('Tout décocher', 'Clear all')}</button>{/if}
					</div>
					<p class="meta mb-4">{t('Sous-total indicatif des lignes en euros. Port renseigné inclus une fois par ligne. Pièces à chiffrer, PCB et mât non inclus. Pour le kit, confirmer port, TVA et disponibilité en France.', 'Indicative subtotal for items priced in euros. Listed shipping is included once per line. Excludes unpriced parts, PCB and mast. Confirm kit shipping, VAT and availability in France.')}</p>
					<!-- BOM Table -->
					{#each items as item (item.id)}
						{@const qty = item.qtyByScenario[scenario]!}
						<div class="row grid grid-cols-[auto_1fr] gap-4 sm:grid-cols-[auto_1fr_auto]">
							<input type="checkbox" aria-label={item.name} checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} />
							<div>
								{#if item.url}<a class="font-bold text-[var(--ink)] hover:underline" href={item.url} target="_blank" rel="noreferrer">{item.name} ↗</a>{:else}<strong>{item.name}</strong>{/if}
								<p>{item.role}</p>
								{#if item.notes}<p class="meta mt-1">{item.notes}</p>{/if}
								{#if item.status === 'unverified'}<span class="text-sm text-[var(--accent-text)]">{t('Référence à confirmer', 'Verify part number')}</span>{/if}
							</div>
							<div class="col-start-2 sm:col-start-3 sm:text-right">
								<div class="price">{item.unitPrice === null ? t('À chiffrer', 'Price needed') : eur(qty * item.unitPrice + (item.shipping ?? 0))}</div>
								<div class="meta">× {qty}{item.shipping ? ` · ${t('port', 'shipping')} ${eur(item.shipping)}` : ''}</div>
							</div>
						</div>
					{/each}
				</section>
				<section class="panel sheet">
					<span class="label-mono text-[var(--accent-text)]">{t('Montréal · $ CA avant taxes', 'Montréal · CAD before tax')}</span>
					<h2 class="title mt-1">{t('Quel coffret pour la platine ?', 'Which enclosure fits the plate?')}</h2>
					<div class="grid gap-5 mt-4 md:grid-cols-2">
						<div>
							<a href={submerged ? '#platine-ivoire' : '#alimentation-ivoire'} class="station-link dotted">
								<img src={stationImage(submerged ? 'platine-ivoire' : 'alimentation-ivoire')} width="1950" height="1300" alt={t('Platine de 128 × 90 mm dans le coffret ivoire', '128 × 90 mm mounting plate in the ivory enclosure')} />
								<span><Box size={16} />Addison · 180 × 125 × 66 mm</span>
							</a>
							<p class="mt-3"><strong>{t('16,98 $ en retrait.', 'CA$16.98 for pickup.')}</strong> <a class="text-link" href="https://addison-electronique.com/fr/boitier-en-plastique-abs-etanche-180-x-125-x-66-mm-ivoire.html">PUREVOLT 11-34</a> {t('à 10,99 $ et', 'at CA$10.99 and')} <a class="text-link" href="https://addison-electronique.com/fr/presse-etoupe-en-nylon-pour-cables-de-3-a-6-5-mm-ip68-paquet-de-4-1.html">{t('4 REDLINK', '4 REDLINK glands')}</a> {t('à 5,99 $. Volume utile annoncé : 170 × 114 × 57 mm, hors contraintes des plots.', 'at CA$5.99. Listed usable space: 170 × 114 × 57 mm before allowing for mounting posts.')}</p>
						</div>
						<div>
							<a href={submerged ? '#platine' : '#alimentation'} class="station-link dotted">
								<img src={stationImage(submerged ? 'platine' : 'alimentation')} width="1950" height="1300" alt={t('Même platine dans le coffret noir', 'Same plate in the black enclosure')} />
								<span><Box size={16} />AliExpress · 150 × 110 × 70 mm</span>
							</a>
							<p class="mt-3"><strong>{t('22,64 $ livré.', 'CA$22.64 delivered.')}</strong> <a class="text-link" href="https://www.aliexpress.com/item/1005013520647831.html">{t('Coffret noir', 'Black enclosure')}</a> {t('à 5,19 $ et 17,45 $ de port. Les presse-étoupes figurent sur l’annonce ; vérifie leur plage de serrage et le fond disponible à réception.', 'at CA$5.19 plus CA$17.45 shipping. The listing shows cable glands. Check their clamping range and usable base area on arrival.')}</p>
						</div>
					</div>
					{#if submerged}
						<p class="mt-4"><strong>{t('Câble de sonde de 7 mm :', '7 mm probe cable:')}</strong> {t('les raccords REDLINK de 3 à 6,5 mm sont trop petits. Prends un PG9 pour la sonde et vérifie sa plage de serrage.', 'the 3–6.5 mm REDLINK glands are too small. Get a PG9 for the probe and check its clamping range.')}</p>
						<p class="meta mt-2">{t('Prix et stock à revérifier. Traversée SMA étanche à prévoir dans les deux cas. Ces options remplacent le coffret du comparatif en euros.', 'Recheck price and stock. Both options need a sealed SMA bulkhead. They replace the enclosure in the euro comparison.')}</p>
					{:else}
						<p class="meta mt-4">{t('Économie indicative : 5,66 $ si les deux gaines font 3 à 6,5 mm et si les fiches passent. Prix et stock à revérifier. Traversée SMA étanche à prévoir dans les deux cas. Ces options remplacent le coffret du comparatif en euros.', 'Potential saving: CA$5.66 if both jackets are 3–6.5 mm in diameter and the plugs fit through. Recheck price and stock. Both options need a sealed SMA bulkhead. They replace the enclosure in the euro comparison.')}</p>
					{/if}
					<details class="mt-4">
						<summary class="font-bold">{t('ABRA et composants à acheter séparément', 'ABRA and parts to buy separately')}</summary>
						<p class="mt-3"><a class="text-link" href="https://abra-electronics.com/montreal-store.html">ABRA · 5465, chemin de la Côte-de-Liesse</a>{t(' :', ':')} <a class="text-link" href="https://abra-electronics.com/wire-cable-accessories/power-cords-plugs/cg-pg7-b-pg7-ip68-waterproof-nylon-plastic-cable-gland-connector.html">{t('PG7 à l’unité', 'Individual PG7 glands')}</a> {t('pour gaines de 3,5 à 6 mm (1,09 $ US) et', 'for 3.5–6 mm jackets (US$1.09) and')} <a class="text-link" href="https://abra-electronics.com/passive-components/resistors/1-4-watt-carbon-film-5/r1-4-1k-1-4-watt-1k-ohm-resistor-r1-4-1k.html">1 kΩ ¼ W</a> {t('(0,07 $ US, minimum 10). Confirme le prix en dollars canadiens avant le déplacement.', '(US$0.07, minimum 10). Confirm the price in Canadian dollars before visiting.')}</p>
						<p class="mt-3">{t('Pour la NB-A, demande le', 'For the NB-A, ask for the')} <a class="text-link" href="https://www.digikey.ca/en/products/detail/phoenix-contact/1715747/260633">{t('bornier 1715747', '1715747 terminal block')}</a> {t('et le', 'and the')} <a class="text-link" href="https://www.digikey.ca/en/products/detail/kyocera-avx/SR215C104KAR/936830">100 nF X7R SR215C104KAR</a>{t('. Disponibilité locale non confirmée. Chez DigiKey, regroupe les achats pour amortir les', '. Local availability is unconfirmed. At DigiKey, combine orders to spread the')} <a class="text-link" href="https://www.digikey.ca/en/help-support/delivery-information/delivery-time-and-cost">{t('frais de livraison', 'shipping cost')}</a>.</p>
					</details>
				</section>
			{:else if section === 'comparatifs' && submerged}
				<PondCells {notes} {record} version={version === 'R' ? 'R' : 'B'} />
			{:else if section === 'comparatifs'}
				{#if version === 'A2'}
				<section class="panel sheet">
					<h2 class="title">{t('Le solaire passera-t-il l’hiver ?', 'Will solar power last through winter?')}</h2>
					<p class="lead">{t('AxON 5 W et batterie de 48 Wh. Remplace les exemples par tes relevés. Mets 100 % pour un panneau dégagé, 25 % si les arbres bloquent trois quarts de l’énergie. Le gel et la neige peuvent empêcher toute recharge pendant plusieurs jours.', 'AxON 5 W and 48 Wh battery. Replace the examples with your measurements. Enter 100% for an unobstructed panel or 25% if trees block three quarters of the energy. Frost and snow may prevent charging for days.')}</p>
					<div class="trial solar">
						{#each solarInputs as field}
							<label>{field.name}<input inputmode="decimal" value={notes[field.id] ?? field.initial} oninput={e => record(field.id, e.currentTarget.value)} /></label>
						{/each}
					</div>
					<div class="summary" aria-live="polite">
						{#if solar}
							<div class="grid gap-3 sm:grid-cols-3">
								<div>{t('Besoin quotidien', 'Daily demand')}<div class="price">{wh(solar.usage)}</div></div>
								<div>{t('Apport par jour de recharge', 'Yield per charging day')}<div class="price">{wh(solar.harvest)}</div></div>
								<div>{t('Réserve sans recharge', 'Reserve without charging')}<div class="price">{solar.days} {t('jours', 'days')}</div></div>
							</div>
							<p class="mt-4"><strong>{t('Décembre :', 'December:')} {wh(solar.balance)} {t('de bilan théorique.', 'theoretical net energy.')}</strong>
								{#if solar.blocked > solar.days}
									{t('La réserve prévue ne couvre pas cette coupure, même en partant à pleine charge.', 'The estimated reserve cannot cover this interruption, even starting with a full battery.')}
								{:else if solar.balance <= 0}
									{t('Apport insuffisant ou sans marge. Cherche une exposition plus dégagée.', 'Not enough energy or no margin. Look for a sunnier spot.')}
								{:else}
									{t('Le bilan est positif dans cette simulation, pas une garantie sur site.', 'This simulation shows a surplus, not a guarantee of real-world performance.')}
								{/if}
								{#if solar.blocked > 0 && solar.recovery !== null && solar.days >= solar.blocked}
									{t('Après la coupure, environ', 'After the interruption, about')} {solar.recovery} {t('jour(s) de recharge seraient nécessaires pour rattraper le déficit.', 'charging days would be needed to recover the deficit.')}
								{/if}
							</p>
						{:else}
							{t('Vérifie les valeurs : de 0,001 à 240 Wh, de 0 à 100 % et de 0 à 31 jours entiers.', 'Check the values: 0.001–240 Wh, 0–100% and 0–31 whole days.')}
						{/if}
					</div>
					<p>{t('Base PVGIS de décembre à 40° : 3,55 heures de plein soleil équivalent par jour, avant ombre locale. Au-dessus du poteau proposé, le LiDAR de 2021 laisse passer environ 94 % du soleil direct ; garde une marge pour la neige et les arbres qui poussent. Hypothèses : 50 % de rendement jusqu’au stockage, 85 % à la sortie,', 'December PVGIS baseline at 40°: 3.55 equivalent full-sun hours per day before local shading. Above the proposed post, the 2021 LiDAR data lets through about 94% of direct sunlight. Allow a margin for snow and tree growth. Assumptions: 50% efficiency to storage, 85% at the output,')} <a class="text-link" href="https://docs.voltaicsystems.com/usb-battery-packs/">{t('26 mW de veille V50', '26 mW V50 standby draw')}</a> {t('et 35 % de capacité réservée. Le surplus n’est pas stockable au-delà de 48 Wh.', 'and 35% of capacity held in reserve. Storage is capped at 48 Wh.')}</p>
					<p class="meta mt-2">{t('Ce calcul ne simule ni la météo jour par jour ni le vieillissement. L’orientation à 60° de l’ancienne étude ne correspond pas au support BK102. Charge uniquement de 0 à 45 °C ; la sortie peut se couper sous −15 °C.', 'This calculation does not model daily weather or ageing. The 60° angle from the earlier study does not match the BK102 bracket. Charge only from 0 to 45 °C. Output may shut off below −15 °C.')}</p>
					<div class="options">
						<a class="button primary" href="#etape-4">{t('Mesurer sur 24 h', 'Measure over 24 h')}</a>
						<a class="button" href="#solaire">{t('Voir la pose', 'View installation')}</a>
						<a class="button" href="#questions">{t('Carnet et export', 'Notebook and export')}</a>
					</div>
					<SolarChart />
				</section>
				{:else}
				<!-- Radio, sensors & autonomy calculator -->
				<section class="panel sheet">
					<!-- Interactive autonomy calculator -->
					<h2 class="title">{t('Combien de temps le pack tiendra-t-il ?', 'How long will the pack last?')}</h2>
					<p class="lead">{t('Pour le pack 18650 branché sur JP1. Mesure le courant en série côté batterie, USB et solaire absents. Débranche avant de changer de calibre. Ne place jamais l’ampèremètre entre les bornes du pack.', 'For the 18650 pack on JP1. Measure current in series on the battery side with USB and solar disconnected. Disconnect power before switching ranges. Never place an ammeter across the pack terminals.')}</p>
					<h3 class="mt-6">{t('Une mesure toutes les…', 'Take a reading every…')}</h3>
					<div class="options">
						{#each [5, 15, 30, 60] as minutes}
							<button type="button" class="button" aria-pressed={cadenceMin === minutes} onclick={() => record('cadence', String(minutes))}>{minutes} min</button>
						{/each}
					</div>
					<h3>{t('Capacité du pack 1S', '1S pack capacity')}</h3>
					<div class="options">
						{#each [1, 2] as n}
							<button type="button" class="button" aria-pressed={batteryCount === n} onclick={() => record('pack', String(n))}>{n * 3400} mAh · {n === 1 ? '1S' : '1S2P'}</button>
						{/each}
					</div>
					<label class="flex-wrap">{t('Courant de veille (µA)', 'Sleep current (µA)')}<input class="w-28 rounded-lg border border-[var(--line)] px-3 py-1" type="number" min="0" step="any" value={sleep} oninput={e => record('sleep', e.currentTarget.value)} /></label>
					<label class="mt-3 flex-wrap">{t('Charge par réveil (mAh)', 'Charge per wake-up (mAh)')}<input class="w-28 rounded-lg border border-[var(--line)] px-3 py-1" inputmode="decimal" value={notes.charge ?? t('0,033', '0.033')} oninput={e => record('charge', e.currentTarget.value)} /></label>
					<div class="summary grid gap-5 sm:grid-cols-3" aria-live="polite">
						{#if dailyMah > 0}
							<div>{t('Consommation', 'Consumption')}<div class="price">{decimal(dailyMah, 2)} {t('mAh/j', 'mAh/day')}</div></div>
							<div>{t('Durée théorique', 'Theoretical runtime')}<div class="price">{Math.floor(theoreticalDays)} {t('jours', 'days')}</div></div>
							<div>{t('Avec 35 % de réserve', 'With 35% reserve')}<div class="price">{decimal(practicalMonths, 1)} {t('mois', 'months')}</div></div>
						{:else}{t('Indique une charge positive et un courant de veille positif ou nul.', 'Enter a positive charge and a sleep current of zero or more.')}{/if}
					</div>
					<p class="meta">{cyclesPerDay} {t('cycles par jour, plus la veille sur 24 h. Estimation, pas une durée garantie : ni vieillissement, ni autodécharge, ni pertes dues au froid ne sont modélisés. Le calculateur ne modifie pas le firmware.', 'cycles per day plus 24 h of standby. This estimate does not account for ageing, self-discharge or cold-weather losses. It is not a runtime guarantee. The calculator does not change the firmware.')}</p>
					<p class="mt-3">{t('À 15 min et 0,033 mAh par réveil, le pack de 6 800 mAh avec 35 % de réserve tient environ 198 jours si la veille atteint 800 µA. Pour viser un an, reste sous 373 µA dans ces hypothèses. Mesure avant de choisir la fréquence d’entretien.', 'At 15-minute intervals and 0.033 mAh per wake-up, a 6,800 mAh pack with 35% reserve lasts about 198 days if sleep current reaches 800 µA. For a year under these assumptions, stay below 373 µA. Measure before deciding on a service interval.')}</p>
					<a href="#ouvert" class="text-link mt-3 inline-block">{t('Voir la version sur pack', 'View the battery-only version')}</a>
				</section>
				{/if}
			{:else}
				<!-- Open questions checklist -->
				<section class="panel sheet">
					<h2 class="title">{t('Carnet de terrain', 'Field notebook')}</h2>
					<p class="lead">{t('Note tes observations et coche chaque point vérifié. Les réponses restent dans ce navigateur.', 'Record your observations and tick each item as you verify it. Your answers stay in this browser.')}</p>
					<div class="summary">{checklist.countChecked(questions.map(q => q.id))} / {questions.length} {t('points vérifiés', 'items checked')}</div>
					<div class="flex flex-wrap gap-4 items-center">
						<button type="button" class="button primary" onclick={download}><Download size={16}/>{t('Exporter le carnet', 'Export notebook')}</button>
						<a href="#firmware" class="text-link">{t('Cotes et seuils', 'Dimensions and thresholds')}</a>
					</div>
					<h3 class="mt-7">{t('Essais sur 209 m', 'Tests over 209 m')}</h3>
					<p>{t('Garde la même session et compte au moins 20 numéros de suite, sans redémarrer. Exemple : de 12 à 31 inclus, 20 essais. Ne compte que les numéros distincts reçus. Note aussi les échecs TX. Confirme ensuite sur 24 h, à la cadence de pose.', 'Stay in the same session and count at least 20 consecutive sequence numbers without restarting. For example, 12 through 31 gives 20 attempts. Count only unique numbers received. Record TX failures too. Then confirm over 24 h at the intended reporting interval.')}</p>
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
					<h3>{t('Mesures et observations', 'Measurements and observations')}</h3>
					{#each questions as question}
						<div class="row space-y-3">
							<label><input type="checkbox" checked={checklist.isChecked(question.id)} onchange={() => checklist.toggle(question.id)} /><strong>{question.title}</strong></label>
							<p><RichText text={question.detail} /></p>
							<textarea aria-label="{t('Notes :', 'Notes:')} {question.title}" rows="2" placeholder={t('Mes observations…', 'My observations…')} class="w-full rounded-lg border border-[var(--line)] p-3" value={notes[question.id] ?? ''} oninput={event => record(question.id, event.currentTarget.value)}></textarea>
						</div>
					{/each}
					<a class="button primary" href="#etape-2">{t('Préparer le test LoRa', 'Plan the LoRa test')} <ArrowRight size={16} /></a>
				</section>
			{/if}
		</div>
	{/snippet}
</Guide>

<style>
	.versions { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px 14px; align-items: center; max-width: 440px; margin-top: 22px; font-size: 14px; }
	.versions > span { color: var(--muted); font-weight: 650; }
	.versions div { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface); }
	.versions button { padding: 7px 8px; border-radius: 8px; font-weight: 700; color: var(--body); }
	.versions button:hover, .versions [aria-pressed=true] { background: var(--tint); color: var(--accent-text); }
	.versions a { grid-column: 2; justify-self: start; }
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
