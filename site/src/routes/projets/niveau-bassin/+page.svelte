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
	import { station } from '$lib/data/station';
	import { BASSIN_BOM, BASSIN_OPEN_QUESTIONS as questions, BASSIN_SCENARIOS as scenarios, BASSIN_TUTORIAL as steps, computeBassinScenarioTotal, type BassinScenarioId } from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';
	import orthoImg from '../../../../../projects/niveau-bassin/assets/terrain/ortho.jpg';

	const sections = [
		{ id: 'terrain', label: 'Terrain', icon: Mountain },
		{ id: 'achats', label: 'Matériel', icon: Package },
		{ id: 'comparatifs', label: 'Autonomie', icon: Battery },
		{ id: 'questions', label: 'Carnet', icon: ClipboardList },
		{ id: 'montage', label: 'Vue 3D', icon: Box, anchors: station.map(item => item.id) },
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
			nodes: [{ icon: Battery, label: 'Pack 1S', value: 'Borne positive' }, { icon: Zap, label: 'Ampèremètre', value: 'Entrée courant → COM' }, { icon: Cpu, label: 'Émetteur', value: 'Entrée positive' }],
			caption: 'Retour direct du négatif de la carte au négatif du pack. Ne mesure jamais un courant en parallèle.'
		},
		{
			nodes: [{ icon: Radio, label: 'LoRa', value: 'Trame radio' }, { icon: Cpu, label: 'ESPHome', value: 'Contrôle du message' }, { icon: Wifi, label: 'Wi-Fi', value: 'Réseau de la maison' }],
			caption: 'Le récepteur garde sa propre alimentation USB 5 V.'
		},
		{
			nodes: [{ icon: Ruler, label: 'Distance', value: '550 mm = 55 cm' }, { icon: Waves, label: 'Hauteur', value: '160 − 55 = 105 cm' }, { icon: Bell, label: 'Alerte', value: 'Selon les seuils' }],
			caption: 'Exemple uniquement. Une hauteur en pourcentage ne donne pas le volume d’un bassin irrégulier.'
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
	let scenario = $state<BassinScenarioId>('C');
	const active = $derived(scenarios.find(s => s.id === scenario)!);
	const items = $derived(BASSIN_BOM.filter(item => item.qtyByScenario[scenario]));
	const itemIds = $derived(items.map(i => i.id));
	const questionIds = questions.map(q => q.id);
	const storage = 'hardware-bassin-notes-v1';
	let notes = $state<Record<string, string>>({});
	const illustrations = ['pose', 'maison', 'carte', 'ouvert', 'maison', 'ferme'];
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
	const keys = [...questionIds, 'cadence', 'pack', 'sleep', 'charge', 'fond', 'plein', 'bas', 'haut',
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
			`Simulation : ${cadenceMin} min · ${batteryCount * 3400} mAh · ${sleep ?? '—'} µA · ${charge || '—'} mAh/cycle · ${dailyMah ? dailyMah.toFixed(2) : '—'} mAh/j`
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
	description="Construis une station autonome sur site. Deux cartes LoRa relaient la hauteur d’eau sur 209 m jusqu’à Home Assistant, sans Wi-Fi au bassin."
	facts={[{ icon: MapPin, label: 'LoRa' }, { icon: Radio, label: 'LoRa 868 MHz' }]}
	image="/bassin.webp" alt="Illustration de la liaison radio entre le capteur au-dessus du bassin et la maison, à travers les arbres"
	completion="Parcours terminé. Conserve les mesures de référence et surveille les premières semaines de fonctionnement.">
	<!-- Step-by-step prototyping tutorial -->
	{#snippet visual(step)}
		<a class="station-link dotted" href="#{illustrations[step.number-1]}">
			<img src="/bassin/{illustrations[step.number-1]}.webp" alt="Illustration du montage, étape {step.number}" width="1950" height="1300" />
			<span><Box size={16} />Explorer en 3D</span>
		</a>
		{#if step.number === 1}
			<MeasureLevel />
		{:else}
			<FlowDiagram {...diagrams[step.number - 2]} />
		{/if}
		<div class="mt-4 flex flex-wrap gap-4 text-sm">
			<a class="text-link" href="#montage">Station complète</a>
			{#if step.number >= 2}<a class="text-link" href="#firmware">Firmware et étalonnage</a>{/if}
			{#if step.number === 3 || step.number === 6}<a class="text-link" href="#fabrication">Câblage et fabrication</a>{/if}
			{#if step.number === 1 || step.number === 6}
				<a class="text-link" href="#questions">Ouvrir le carnet de terrain</a>
			{/if}
			{#if step.number <= 2}
				<a class="text-link" href="#terrain">Simuler la hauteur des antennes</a>
			{:else if step.number === 3}
				<a class="text-link" href="#achats">Comparer les quatre scénarios</a>
			{:else if step.number === 4}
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
				<!-- Scenarios & Interactive BOM -->
				<section class="panel sheet">
					<h2 class="title">Choisir le matériel</h2>
					<p class="lead">Le tutoriel suit le scénario C. Teste les deux radios avant d’acheter la suite. <a class="text-link" href="#fabrication">Pièces du PCB et du support en option</a>.</p>
					<div class="options">
						{#each scenarios as choice}
							<button class="button" type="button" aria-pressed={choice === active} onclick={() => scenario = choice.id}>
								{choice.id} · {choice.name.split(' — ')[1]} · {eur(computeBassinScenarioTotal(choice.id))}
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
					{#if scenario !== 'C'}<p class="mt-4 font-bold text-[var(--accent-text)]">Le CN3791 seul ne coupe pas la charge sous 0 °C. Ne charge jamais un accu Li-ion sous 0 °C. Prévois une protection thermique adaptée avant installation.</p>{/if}
					<!-- BOM summary bar -->
					<div class="summary flex flex-wrap items-center justify-between gap-3">
						<span class="price">{eur(computeBassinScenarioTotal(scenario))} TTC</span>
						<span>{checklist.countChecked(itemIds)} / {items.length} articles prêts</span>
						{#if checklist.countChecked(itemIds)}<button type="button" class="text-link" onclick={() => checklist.resetKeys(itemIds)}>Tout décocher</button>{/if}
					</div>
					<p class="meta mb-4">Prix indicatifs pour la France. Port renseigné inclus une fois par ligne. Les accessoires sans prix, la protection thermique et un éventuel mât ne sont pas comptés.</p>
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
				<!-- Radio, sensors & autonomy calculator -->
				<section class="panel sheet">
					<!-- Interactive autonomy calculator -->
					<h2 class="title">Autonomie sans solaire</h2>
					<p class="lead">Change la cadence, la capacité et le courant de veille pour estimer l’intervalle entre deux recharges.</p>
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
					<a href="#etape-4" class="text-link mt-3 inline-block">Mesurer le courant de veille</a>
				</section>
				<!-- Solar chart -->
				<SolarChart />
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
	.trial label { min-width: 0; font-size: 14px; font-weight: 700; flex-direction: column; justify-content: end; }
	.trial input { width: 100%; min-width: 0; padding: 9px; border-radius: 8px; border: 1px solid var(--line); background: var(--subtle); font: 500 16px var(--font-sans); }
	@media (width < 820px) {
		.trial { grid-template-columns: repeat(2, minmax(0,1fr)); }
		.trial label:first-child { grid-column: 1/-1; }
	}
</style>
