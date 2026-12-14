<script lang="ts">
	import { Blinds, Cable, CodeXml, ExternalLink, House, Package, Radio, ShoppingBasket, Wifi } from '@lucide/svelte';
	import { page } from '$app/state';
	import Guide from '$lib/components/Guide.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';
	import Adaptateur from '$lib/somfy/Adaptateur.svelte';
	import Cablage from '$lib/somfy/Cablage.svelte';
	import Reglages from '$lib/somfy/Reglages.svelte';
	import { budget, COMMANDE, euros, FIRMWARE, MATERIEL } from '$lib/somfy/installation';
	import { SCHEMAS, type Schema } from '$lib/somfy/montage';
	import { ETAPES, FLASH } from '$lib/somfy/tutoriel';
	import { checklist } from '$lib/stores/checklist.svelte';

	const views = Object.keys(SCHEMAS) as Schema[];
	const sections = [
		{ id: 'achats', label: 'Matériel', icon: Package },
		{ id: 'cablage', label: 'Câblage', icon: Cable, anchors: views },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml },
		{ id: 'installation', label: 'Installation', icon: House }
	];
	const callouts = [
		{ label: 'WT32-ETH01', href: '#achats', x: 315, y: 149, d: 'M315 149L228 62H99', left: '11%', top: '8%' },
		{ label: 'CH340G', href: '#flash', x: 147, y: 235, d: 'M147 235L88 294H29', left: '4%', top: '76%' },
		{ label: 'CC1101', href: '#radio', x: 416, y: 275, d: 'M416 275L465 324H528', left: '70%', top: '84%' }
	];
	const vue = $derived(views.find(v => page.url.hash === `#${v}`) ?? 'service');
	const total = $derived(checklist.countChecked(MATERIEL.map(item => item.id)));
</script>

<svelte:head>
	<title>Volets Somfy RTS — Hardware Journey</title>
	<meta name="description" content="Reproduis la passerelle ESPSomfy-RTS de l’appartement : WT32-ETH01, CC1101, schémas de câblage, appairage des volets, Home Assistant et Alexa." />
</svelte:head>

{#snippet liensFlash()}
	<div class="links">
		<a class="text-link" href={FIRMWARE.releases} target="_blank" rel="noreferrer">ESPSomfy-RTS {FIRMWARE.version} <ExternalLink size={15} /></a>
		<a class="text-link" href={FIRMWARE.flasheurWeb} target="_blank" rel="noreferrer">Flasheur web ESPHome <ExternalLink size={15} /></a>
		<a class="text-link" href={FIRMWARE.wiki} target="_blank" rel="noreferrer">Wiki du projet <ExternalLink size={15} /></a>
	</div>
{/snippet}

{#snippet integration()}
	<FlowDiagram nodes={[
		{ icon: House, label: 'Home Assistant', value: 'Entités cover' },
		{ icon: Wifi, label: 'WT32-ETH01', value: 'Wi-Fi du logement' },
		{ icon: Radio, label: 'CC1101', value: 'RTS · 433,42 MHz' },
		{ icon: Blinds, label: '3 volets', value: 'Salon et chambre' }
	]} caption="Le boîtier envoie les ordres radio. Les télécommandes d’origine fonctionnent toujours." />
	<div class="links">
		<a class="text-link" href={FIRMWARE.integration.depot} target="_blank" rel="noreferrer">Intégration ESPSomfy-RTS-HA {FIRMWARE.integration.version} <ExternalLink size={15} /></a>
	</div>
{/snippet}

<Guide steps={ETAPES} {sections} title="Volets" accent="Somfy RTS" eyebrow="Projet déployé · Appartement"
	description="Une passerelle Wi-Fi pour les deux volets du salon et celui de la chambre. Reproduis le montage et pilote tes volets depuis Home Assistant et Alexa."
	facts={[{ icon: Blinds, label: '3 volets' }, { icon: Radio, label: '433,42 MHz' }, { icon: ShoppingBasket, label: budget }]}
	image="/somfy.svg" alt="Illustration de la passerelle : WT32-ETH01, module radio à antenne SMA et adaptateur USB-série."
	completion="Montage vérifié. Garde une sauvegarde privée de la configuration et des temps de course de tes volets.">
	{#snippet annotations()}
		{#each callouts as point}
			<a class="callout" href={point.href} style:left={point.left} style:top={point.top}>{point.label}</a>
			<svg viewBox="0 0 670 392" aria-hidden="true">
				<path d={point.d} stroke="currentColor" fill="none" stroke-width="1.1" />
				<circle cx={point.x} cy={point.y} r="5.5" stroke="white" stroke-width="2" fill="var(--accent)" />
			</svg>
		{/each}
	{/snippet}
	{#snippet visual(step)}
		{#if step.number === 1}
			<Adaptateur />
			<div class="links">
				<a class="text-link" href="#achats">Liste du matériel</a>
				<a class="text-link" href="#installation">Voir l’installation réalisée</a>
			</div>
		{:else if step.number === 2}
			<Cablage vue="flash" />
			{@render liensFlash()}
		{:else if step.number === 3}
			<Cablage vue="radio" />
			<a class="text-link" href="#service">Comparer au câblage en service</a>
		{:else if step.number === 4}
			<Cablage vue="service" />
			<a class="text-link" href="#firmware">Réglages réseau et option Ethernet</a>
		{:else if step.number === 5}
			<Reglages mode="radio" />
		{:else if step.number === 6}
			<Reglages mode="volets" />
		{:else if step.number === 7}
			<figure class="placement dotted">
				<img src="/volet-salon.svg" width="320" height="190" alt="Volet du salon et sa commande murale" />
				<figcaption><strong>Deux trajets à tester</strong><br />La passerelle doit atteindre les moteurs, mais aussi recevoir les télécommandes utilisées dans chaque pièce.</figcaption>
			</figure>
		{:else}
			{@render integration()}
			<Reglages mode="volets" />
		{/if}
	{/snippet}
	{#snippet children(section)}
		<section class="sheet panel reference">
			{#if section === 'achats'}
				<h2 class="title">Le matériel de la passerelle</h2>
				<p class="lead">Quatre références commandées sur Amazon.fr. Prix TTC relevés le 26 novembre 2026, hors livraison et accessoires. Les cases servent à préparer un autre exemplaire.</p>
				<div class="summary flex flex-wrap justify-between gap-2" aria-live="polite">
					<strong>{total} / {MATERIEL.length} éléments réunis</strong>
					<span>Références commandées · <strong class="price">{budget}</strong></span>
				</div>
				{#each MATERIEL as item, i}
					{#if i === COMMANDE.length}<h3>À prévoir en complément</h3>{/if}
					<div class="row flex flex-wrap justify-between gap-3">
						<label class="min-w-0 grow basis-96">
							<input type="checkbox" checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} />
							<span><strong>{item.nom}</strong><span class="meta block">{item.detail}</span></span>
						</label>
						{#if 'asin' in item}
							<a class="text-link flex items-center gap-2" href="https://www.amazon.fr/dp/{item.asin}" target="_blank" rel="noreferrer" aria-label="{item.nom} sur Amazon.fr · {euros(item.prix)}">
								{euros(item.prix)} <ExternalLink size={15} />
							</a>
						{/if}
					</div>
				{/each}
				<p class="meta">Câble RJ45 seulement pour la variante Ethernet. Le montage de référence utilise le Wi-Fi.</p>
			{:else if section === 'cablage'}
				<h2 class="title">Les trois câblages</h2>
				<p class="lead">Débranche l’USB avant de déplacer un fil. Pour le brochage, suis ces schémas et les inscriptions des cartes, pas l’illustration d’ensemble.</p>
				<div class="options">
					{#each views as id}
						<a href="#{id}" class="button" aria-current={vue === id ? 'true' : undefined}>{SCHEMAS[id].titre}</a>
					{/each}
				</div>
				{#key vue}<Cablage {vue} />{/key}
				<a class="text-link" href="#etape-{views.indexOf(vue) + 2}">Reprendre cette étape du montage</a>
			{:else if section === 'firmware'}
				<h2 class="title">ESPSomfy-RTS {FIRMWARE.version}</h2>
				<p class="lead">Sur carte neuve uniquement : récupère <code>{FIRMWARE.fichier}.zip</code> et extrais le binaire. Le flasheur ESPHome sert à écrire ce fichier, pas à générer un firmware ESPHome.</p>
				{@render liensFlash()}
				<p class="summary"><strong>Le premier flash efface la carte.</strong> Vérifie le port et suis <a class="text-link" href="#etape-2">les instructions de flash</a> avant d’utiliser ces commandes. Pour une mise à jour, sauvegarde le boîtier puis passe par le réseau.</p>
				<CodeBlock filename="Terminal · carte neuve" downloadName="somfy-premier-flash.txt" code={FLASH} />
				<h3>Radio · réglages enregistrés</h3>
				<Reglages mode="radio" />
				<h3>Réseau · Wi-Fi en service</h3>
				<p>Nom d’hôte <code>volets</code>, fuseau <code>Europe/Paris</code>. Laisse Use Ethernet décoché et suis <a class="text-link" href="#etape-4">la configuration Wi-Fi</a>.</p>
				<details class="summary">
					<summary class="font-bold">Option Ethernet · WT32-ETH01 uniquement</summary>
					<p class="mt-3">Configure d’abord le Wi-Fi et coche Fallback to Wireless. Branche le câble RJ45. Des paramètres incorrects peuvent endommager le contrôleur Ethernet : vérifie la référence de ta carte avant d’enregistrer.</p>
					<Reglages mode="ethernet" />
				</details>
			{:else}
				<h2 class="title">Les trois volets de l’appartement</h2>
				<p class="lead">Passerelle ESPSomfy-RTS {FIRMWARE.version} en service sur le Wi-Fi. Les trois moteurs sont appairés et les télécommandes associées. Cette fiche décrit le montage réalisé, indépendamment de ta progression dans le tutoriel.</p>
				{@render integration()}
				<h3>Zones et temps de course</h3>
				<Reglages mode="volets" />
				<h3>Home Assistant et Alexa</h3>
				<p>L’entrée <code>volets</code> regroupe les appareils. L’intégration est installée manuellement dans <code>{FIRMWARE.integration.dossier}</code>. Le groupe <code>cover.volets</code> réunit les trois volets. L’étiquette Alexa les expose via Matter Hub.</p>
				<p class="summary"><strong>Un volet manque ?</strong> Recharge l’entrée ESPSomfy RTS après tout ajout. Il n’est pas nécessaire de réappairer le moteur.</p>
				<h3>À confirmer sur place</h3>
				<ul class="mt-2 list-disc space-y-2 pl-5">
					<li>Chronométrer les courses pour valider les temps enregistrés.</li>
					<li>Réserver l’adresse dans la box et vérifier la protection de l’interface dans Security.</li>
					<li>Fixer le boîtier plastique au salon et retester la portée jusqu’à la chambre.</li>
				</ul>
				<div class="links">
					<a class="text-link" href="#service">Voir les dix fils en service</a>
					<a class="text-link" href="#etape-6">Appairage et calibration</a>
					<a class="text-link" href="#etape-8">Intégration Home Assistant</a>
				</div>
			{/if}
		</section>
	{/snippet}
</Guide>

<style>
	.links { display: flex; flex-wrap: wrap; gap: 10px 22px; margin-top: 18px; font-size: 14px; }
	.links a { display: inline-flex; align-items: center; gap: 6px; }
	.placement { display: flex; align-items: center; gap: 20px; margin-top: 20px; padding: 18px; border-radius: 12px; }
	.placement img { border-radius: 10px; width: min(45%, 320px); }
	.placement strong { font-weight: 800; color: var(--ink); }
	.options .button[aria-current] { background: var(--tint); border-color: var(--accent); color: var(--accent-text); }
	h3 { margin: 28px 0 9px; }
	code { color: var(--ink); font-size: .9em; }
	@media (width < 600px) {
		.placement { flex-direction: column; }
		.placement img { width: 100%; }
		.options { gap: 6px; }
		.options .button { padding: 6px 8px; font-size: 12px; }
	}
</style>
