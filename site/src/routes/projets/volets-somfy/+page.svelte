<script lang="ts">
	import { eur, language, t } from '$lib/stores/language.svelte';
	import { Blinds, Cable, CodeXml, ExternalLink, House, Package, Radio, ShoppingBasket, Wifi } from '@lucide/svelte';
	import { page } from '$app/state';
	import Guide from '$lib/components/Guide.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';
	import Adaptateur from '$lib/somfy/Adaptateur.svelte';
	import Cablage from '$lib/somfy/Cablage.svelte';
	import Reglages from '$lib/somfy/Reglages.svelte';
	import { budget as budgetByLanguage, COMMANDE as COMMANDEByLanguage, FIRMWARE, MATERIEL as MATERIELByLanguage } from '$lib/somfy/installation';
	import { SCHEMAS, type Schema } from '$lib/somfy/montage';
	import { ETAPES as ETAPESByLanguage, FLASH } from '$lib/somfy/tutoriel';
	import { checklist } from '$lib/stores/checklist.svelte';

	const budget = $derived(budgetByLanguage[language.current]);
	const COMMANDE = $derived(COMMANDEByLanguage[language.current]);
	const MATERIEL = $derived(MATERIELByLanguage[language.current]);
	const ETAPES = $derived(ETAPESByLanguage[language.current]);

	const views = Object.keys(SCHEMAS.fr) as Schema[];
	const sections = $derived([
		{ id: 'achats', label: t('Matériel', 'Parts'), icon: Package },
		{ id: 'cablage', label: t('Câblage', 'Wiring'), icon: Cable, anchors: views },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml },
		{ id: 'installation', label: 'Installation', icon: House }
	]);
	const callouts = [
		{ label: 'WT32-ETH01', href: '#achats', x: 315, y: 149, d: 'M315 149L228 62H99', left: '11%', top: '8%' },
		{ label: 'CH340G', href: '#flash', x: 147, y: 235, d: 'M147 235L88 294H29', left: '4%', top: '76%' },
		{ label: 'CC1101', href: '#radio', x: 416, y: 275, d: 'M416 275L465 324H528', left: '70%', top: '84%' }
	];
	const vue = $derived(views.find(v => page.url.hash === `#${v}`) ?? 'service');
	const total = $derived(checklist.countChecked(MATERIEL.map(item => item.id)));
</script>

<svelte:head>
	<title>{t('Volets Somfy RTS — Hardware Journey', 'Somfy RTS shutters — Hardware Journey')}</title>
	<meta name="description" content={t('Reproduis la passerelle ESPSomfy-RTS de l’appartement : WT32-ETH01, CC1101, schémas de câblage, appairage des volets, Home Assistant et Alexa.', 'Build the apartment’s ESPSomfy-RTS gateway: WT32-ETH01, CC1101, wiring diagrams, shutter pairing, Home Assistant and Alexa.')} />
</svelte:head>

{#snippet liensFlash()}
	<div class="links">
		<a class="text-link" href={FIRMWARE.releases} target="_blank" rel="noreferrer">ESPSomfy-RTS {FIRMWARE.version} <ExternalLink size={15} /></a>
		<a class="text-link" href={FIRMWARE.flasheurWeb} target="_blank" rel="noreferrer">{t('Flasheur web ESPHome', 'ESPHome web flasher')} <ExternalLink size={15} /></a>
		<a class="text-link" href={FIRMWARE.wiki} target="_blank" rel="noreferrer">{t('Wiki du projet', 'Project wiki')} <ExternalLink size={15} /></a>
	</div>
{/snippet}

{#snippet integration()}
	<FlowDiagram nodes={[
		{ icon: House, label: 'Home Assistant', value: t('Entités cover', 'Cover entities') },
		{ icon: Wifi, label: 'WT32-ETH01', value: t('Wi-Fi du logement', 'Home Wi-Fi') },
		{ icon: Radio, label: 'CC1101', value: t('RTS · 433,42 MHz', 'RTS · 433.42 MHz') },
		{ icon: Blinds, label: t('3 volets', '3 shutters'), value: t('Salon et chambre', 'Living room and bedroom') }
	]} caption={t('Le boîtier envoie les ordres radio. Les télécommandes d’origine fonctionnent toujours.', 'The gateway sends radio commands. The original remotes still work.')} />
	<div class="links">
		<a class="text-link" href={FIRMWARE.integration.depot} target="_blank" rel="noreferrer">{t('Intégration ESPSomfy-RTS-HA', 'ESPSomfy-RTS-HA integration')} {FIRMWARE.integration.version} <ExternalLink size={15} /></a>
	</div>
{/snippet}

<Guide steps={ETAPES} {sections} title={t('Volets', 'Somfy RTS')} accent={t('Somfy RTS', 'shutters')} eyebrow={t('Projet déployé · Appartement', 'Deployed · Apartment')}
	description={t('Une passerelle Wi-Fi pour les deux volets du salon et celui de la chambre. Reproduis le montage et pilote tes volets depuis Home Assistant et Alexa.', 'A Wi-Fi gateway for two living room shutters and one bedroom shutter. Build your own and control the shutters from Home Assistant and Alexa.')}
	facts={[{ icon: Blinds, label: t('3 volets', '3 shutters') }, { icon: Radio, label: t('433,42 MHz', '433.42 MHz') }, { icon: ShoppingBasket, label: budget }]}
	image="/somfy.svg" alt={t('Illustration de la passerelle : WT32-ETH01, module radio à antenne SMA et adaptateur USB-série.', 'Gateway illustration: WT32-ETH01, radio module with SMA antenna and USB-to-serial adapter.')}
	completion={t('Montage vérifié. Garde une sauvegarde privée de la configuration et des temps de course de tes volets.', 'Assembly checked. Keep a private backup of the configuration and your shutter travel times.')}>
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
				<a class="text-link" href="#achats">{t('Liste du matériel', 'Parts list')}</a>
				<a class="text-link" href="#installation">{t('Voir l’installation réalisée', 'View the installed setup')}</a>
			</div>
		{:else if step.number === 2}
			<Cablage vue="flash" />
			{@render liensFlash()}
		{:else if step.number === 3}
			<Cablage vue="radio" />
			<a class="text-link" href="#service">{t('Comparer au câblage en service', 'Compare with the in-service wiring')}</a>
		{:else if step.number === 4}
			<Cablage vue="service" />
			<a class="text-link" href="#firmware">{t('Réglages réseau et option Ethernet', 'Network settings and Ethernet option')}</a>
		{:else if step.number === 5}
			<Reglages mode="radio" />
		{:else if step.number === 6}
			<Reglages mode="volets" />
		{:else if step.number === 7}
			<figure class="placement dotted">
				<img src="/volet-salon.svg" width="320" height="190" alt={t('Volet du salon et sa commande murale', 'Living room shutter and wall control')} />
				<figcaption><strong>{t('Deux trajets à tester', 'Two radio paths to test')}</strong><br />{t('La passerelle doit atteindre les moteurs, mais aussi recevoir les télécommandes utilisées dans chaque pièce.', 'The gateway must reach the motors and also receive signals from the remotes used in each room.')}</figcaption>
			</figure>
		{:else}
			{@render integration()}
			<Reglages mode="volets" />
		{/if}
	{/snippet}
	{#snippet children(section)}
		<section class="sheet panel reference">
			{#if section === 'achats'}
				<h2 class="title">{t('Le matériel de la passerelle', 'Gateway parts')}</h2>
				<p class="lead">{t('Quatre références commandées sur Amazon.fr. Prix TTC relevés le 26 novembre 2026, hors livraison et accessoires. Les cases servent à préparer un autre exemplaire.', 'Four items ordered from Amazon.fr. Tax-inclusive prices recorded on 26 November 2026, excluding delivery and accessories. Use the checklist to prepare another build.')}</p>
				<div class="summary flex flex-wrap justify-between gap-2" aria-live="polite">
					<strong>{total} / {MATERIEL.length} {t('éléments réunis', 'items gathered')}</strong>
					<span>{t('Références commandées ·', 'Items ordered ·')} <strong class="price">{budget}</strong></span>
				</div>
				{#each MATERIEL as item, i}
					{#if i === COMMANDE.length}<h3>{t('À prévoir en complément', 'Additional items')}</h3>{/if}
					<div class="row flex flex-wrap justify-between gap-3">
						<label class="min-w-0 grow basis-96">
							<input type="checkbox" checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} />
							<span><strong>{item.nom}</strong><span class="meta block">{item.detail}</span></span>
						</label>
						{#if 'asin' in item}
							<a class="text-link flex items-center gap-2" href="https://www.amazon.fr/dp/{item.asin}" target="_blank" rel="noreferrer" aria-label="{item.nom} {t('sur Amazon.fr ·', 'on Amazon.fr ·')} {eur(item.prix / 100)}">
								{eur(item.prix / 100)} <ExternalLink size={15} />
							</a>
						{/if}
					</div>
				{/each}
				<p class="meta">{t('Câble RJ45 seulement pour la variante Ethernet. Le montage de référence utilise le Wi-Fi.', 'RJ45 cable only for the Ethernet version. The reference build uses Wi-Fi.')}</p>
			{:else if section === 'cablage'}
				<h2 class="title">{t('Les trois câblages', 'Three wiring configurations')}</h2>
				<p class="lead">{t('Débranche l’USB avant de déplacer un fil. Pour le brochage, suis ces schémas et les inscriptions des cartes, pas l’illustration d’ensemble.', 'Unplug USB before moving any wires. For pin assignments, follow these diagrams and the labels on the boards, not the overview illustration.')}</p>
				<div class="options">
					{#each views as id}
						<a href="#{id}" class="button" aria-current={vue === id ? 'true' : undefined}>{SCHEMAS[language.current][id].titre}</a>
					{/each}
				</div>
				<Cablage {vue} interactive />
				<a class="text-link" href="#etape-{views.indexOf(vue) + 2}">{t('Reprendre cette étape du montage', 'Return to this assembly step')}</a>
			{:else if section === 'firmware'}
				<h2 class="title">ESPSomfy-RTS {FIRMWARE.version}</h2>
				<p class="lead">{t('Sur carte neuve uniquement : récupère', 'New boards only: download')} <code>{FIRMWARE.fichier}.zip</code> {t('et extrais le binaire. Le flasheur ESPHome sert à écrire ce fichier, pas à générer un firmware ESPHome.', 'and extract the binary. The ESPHome flasher writes this file; it does not generate ESPHome firmware.')}</p>
				{@render liensFlash()}
				<p class="summary"><strong>{t('Le premier flash efface la carte.', 'The first flash erases the board.')}</strong> {t('Vérifie le port et suis', 'Check the port and follow')} <a class="text-link" href="#etape-2">{t('les instructions de flash', 'the flashing instructions')}</a> {t('avant d’utiliser ces commandes. Pour une mise à jour, sauvegarde le boîtier puis passe par le réseau.', 'before running these commands. For updates, back up the gateway and update over the network.')}</p>
				<CodeBlock filename={t('Terminal · carte neuve', 'Terminal · new board')} downloadName="somfy-premier-flash.txt" code={FLASH} />
				<h3>{t('Radio · réglages enregistrés', 'Radio · saved settings')}</h3>
				<Reglages mode="radio" />
				<h3>{t('Réseau · Wi-Fi en service', 'Network · Wi-Fi in use')}</h3>
				<p>{t('Nom d’hôte', 'Host name')} <code>volets</code>{t(', fuseau', ', time zone')} <code>Europe/Paris</code>{t('. Laisse Use Ethernet décoché et suis', '. Leave Use Ethernet unchecked and follow')} <a class="text-link" href="#etape-4">{t('la configuration Wi-Fi', 'the Wi-Fi setup instructions')}</a>.</p>
				<details class="summary">
					<summary class="font-bold">{t('Option Ethernet · WT32-ETH01 uniquement', 'Ethernet option · WT32-ETH01 only')}</summary>
					<p class="mt-3">{t('Configure d’abord le Wi-Fi et coche Fallback to Wireless. Branche le câble RJ45. Des paramètres incorrects peuvent endommager le contrôleur Ethernet : vérifie la référence de ta carte avant d’enregistrer.', 'Set up Wi-Fi first and enable Fallback to Wireless. Plug in the RJ45 cable. Incorrect settings can damage the Ethernet controller. Check your board model before saving.')}</p>
					<Reglages mode="ethernet" />
				</details>
			{:else}
				<h2 class="title">{t('Les trois volets de l’appartement', 'The three apartment shutters')}</h2>
				<p class="lead">{t('Passerelle ESPSomfy-RTS', 'ESPSomfy-RTS gateway')} {FIRMWARE.version} {t('en service sur le Wi-Fi. Les trois moteurs sont appairés et les télécommandes associées. Cette fiche décrit le montage réalisé, indépendamment de ta progression dans le tutoriel.', 'running on Wi-Fi. All three motors are paired and the remotes are linked. This page describes the actual installation, independent of your progress in the tutorial.')}</p>
				{@render integration()}
				<h3>{t('Zones et temps de course', 'Areas and travel times')}</h3>
				<Reglages mode="volets" />
				<h3>{t('Home Assistant et Alexa', 'Home Assistant and Alexa')}</h3>
				<p>{t('L’entrée', 'The')} <code>volets</code> {t('regroupe les appareils. L’intégration est installée manuellement dans', 'entry groups the devices. The integration is installed manually in')} <code>{FIRMWARE.integration.dossier}</code>{t('. Le groupe', '. The group')} <code>cover.volets</code> {t('réunit les trois volets. L’étiquette Alexa les expose via Matter Hub.', 'includes all three shutters. The Alexa label exposes them through Matter Hub.')}</p>
				<p class="summary"><strong>{t('Un volet manque ?', 'Missing a shutter?')}</strong> {t('Recharge l’entrée ESPSomfy RTS après tout ajout. Il n’est pas nécessaire de réappairer le moteur.', 'Reload the ESPSomfy RTS entry after adding a shutter. There is no need to pair the motor again.')}</p>
				<h3>{t('À confirmer sur place', 'To check on site')}</h3>
				<ul class="mt-2 list-disc space-y-2 pl-5">
					<li>{t('Chronométrer les courses pour valider les temps enregistrés.', 'Time the full travel to verify the stored durations.')}</li>
					<li>{t('Réserver l’adresse dans la box et vérifier la protection de l’interface dans Security.', 'Reserve the address on the router and check interface protection under Security.')}</li>
					<li>{t('Fixer le boîtier plastique au salon et retester la portée jusqu’à la chambre.', 'Mount the plastic enclosure in the living room and retest the range to the bedroom.')}</li>
				</ul>
				<div class="links">
					<a class="text-link" href="#service">{t('Voir les dix fils en service', 'View all ten in-service wires')}</a>
					<a class="text-link" href="#etape-6">{t('Appairage et calibration', 'Pairing and calibration')}</a>
					<a class="text-link" href="#etape-8">{t('Intégration Home Assistant', 'Home Assistant integration')}</a>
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
