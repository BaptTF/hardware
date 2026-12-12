<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ArrowRight, Box, Cable, CircuitBoard, ExternalLink, Minus, PackageOpen, Plus, Search } from '@lucide/svelte';
	import { MULTICAPTEUR_PINS as pins, MULTICAPTEUR_TUTORIAL as steps, type BomItem } from '$lib/data/projects';
	import { finishes, parts, sensors, materials, type Part } from '$lib/data/guide';
	import { checklist } from '$lib/stores/checklist.svelte';
	import WiringDiagram from './WiringDiagram.svelte';
	import Montage from './Montage.svelte';
	import Carrier from './Carrier.svelte';
	import PinGuide from './PinGuide.svelte';
	import RichText from './RichText.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import multicapteurYaml from '../../../../projects/multicapteur-esp32/firmware/multicapteur.yaml?raw';
	import pmsYaml from '../../../../projects/multicapteur-esp32/firmware/pms5003.yaml?raw';
	import secretsExample from '../../../../projects/multicapteur-esp32/firmware/secrets.yaml.example?raw';

	let { section, showPart }: { section: string; showPart: (part: Part) => void } = $props();
	let units = $state(1);
	let show3D = $state(true);
	let displayed = $state(sensors.map(sensor => sensor.id));
	let query = $state('');
	const includePms = $derived(checklist.isChecked('mc-option-pms'));
	const includeKit = $derived(checklist.isChecked('mc-option-kit'));
	const visible = $derived(materials());
	const ids = $derived(visible.map(item => item.id));
	const count = $derived(checklist.countChecked(ids));
	const total = $derived(visible.reduce((sum, item) => sum + price(item), 0));
	const issues = steps.flatMap(step => (step.troubleshooting ?? []).map(issue => ({ ...issue, step })));
	const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
	const results = $derived(issues.filter(issue => normalize(`${issue.step.title} ${issue.problem} ${issue.fix}`).includes(normalize(query.trim()))));
	const selected = $derived(sensors.find(part => page.url.hash === `#cablage-${part.id}`));
	const finish = $derived(finishes.find(view => page.url.hash === `#${view.anchor}`));
	const enclosure = $derived(finish?.anchor.startsWith('boitier'));
	const shownPins = $derived(pins.filter(pin => selected ? pin.moduleId === selected.id : show3D ? displayed.includes(pin.moduleId) : !pin.optional || includePms));
	const cad = (n: number) => `${n.toFixed(2).replace('.', ',')} $ CA`;

	function price(item: BomItem) {
		return (item.price ?? 0) * (item.shared ? 1 : units);
	}

	function showPrototype(use3D: boolean) {
		show3D = use3D;
		if (finish) goto('#cablage');
	}
</script>

{#if section === 'pcb'}
	<Carrier />
{:else if section === 'achats'}
	<!-- Shopping list -->
	<section class="sheet panel">
		<h2 class="title">Matériel du montage</h2>
		<p class="lead">Coche ce que tu as sous la main. Les liens ouvrent les références du panier AliExpress pour Montréal.</p>
		<div class="options">
			<div class="flex items-center gap-3">
				Unités
				<button type="button" class="square" aria-label="Retirer une unité" disabled={units === 1} onclick={() => units--}><Minus size={16} /></button>
				{units}
				<button type="button" class="square" aria-label="Ajouter une unité" disabled={units === 10} onclick={() => units++}><Plus size={16} /></button>
			</div>
			<label><input type="checkbox" checked={includeKit} onchange={() => checklist.toggle('mc-option-kit')} />Kit de condensateurs (+5,79 $)</label>
			<label><input type="checkbox" checked={includePms} onchange={() => checklist.toggle('mc-option-pms')} />PMS5003 (+20,58 $ / unité, non vérifié)</label>
		</div>
		<!-- Totals bar -->
		<div class="totals">
			<span>Estimation du panier <strong class="ml-2 font-mono text-lg">{cad(total)}</strong></span>
			<span>{count} / {visible.length} articles prêts</span>
			{#if count}<button type="button" class="text-link" onclick={() => checklist.resetKeys(ids)}>Tout décocher</button>{/if}
		</div>
		<p class="hint">Somme des prix relevés, hors remises et articles sans prix. Les outils, la plaque et les assortiments sont comptés une seule fois. Estimation notée au panier pour une unité avec BME280 : environ 76 $ CA, à confirmer au paiement.</p>
		<!-- Table -->
		{#each visible as item}
			{@const part = parts.find(p => item.id === `mc-${p.id}`)}
			{#if item.id === 'mc-esp32' || item.id === 'mc-breadboard'}
				<h3>{part ? 'Carte et capteurs' : 'Câblage et atelier'}</h3>
			{/if}
			<div class="item">
				<input aria-label={item.name} type="checkbox" checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} />
				{#if part}
					<button class="preview" type="button" aria-label="Identifier {part.name}" onclick={() => showPart(part)}>
						<img src={part.image} alt="" width="62" height="62" />
					</button>
				{/if}
				<div class="item-content">
					{#if item.url}
						<a class="inline-flex items-center gap-1.5 font-bold hover:underline" href={item.url} target="_blank" rel="noreferrer">{item.name}<ExternalLink size={14} /></a>
					{:else}
						<strong>{item.name}</strong>
					{/if}
					<p>{item.role}</p>
					{#if item.warning}<p class="mt-1 text-sm text-amber-800 dark:text-amber-200">{item.warning}</p>{/if}
				</div>
				<span class="qty">× {item.shared ? 1 : units}</span>
				<span class="price">{item.price === null ? '—' : cad(price(item))}</span>
			</div>
		{/each}
		<div class="mt-6 flex flex-wrap gap-4">
			<a class="button primary" href="#etape-1">Vérifier le matériel <ArrowRight size={16} /></a>
			<a class="button" href="/outillage/">Outillage et Fab Lab</a>
		</div>
	</section>
{:else if section === 'cablage'}
	<!-- Wiring & pinout -->
	<section class="sheet panel">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h2 class="title">Câblage de l’ESP32</h2>
			<nav class="mode" aria-label="Vues du multicapteur">
				<button type="button" aria-pressed={!finish && show3D} onclick={() => showPrototype(true)}><Box size={17} />Montage 3D</button>
				<a href="#soude" aria-current={finish && !enclosure ? 'page' : undefined}><CircuitBoard size={17} />Carte soudée</a>
				<a href="#boitier" aria-current={enclosure ? 'page' : undefined}><PackageOpen size={17} />Boîtier 3D</a>
				<button type="button" aria-pressed={!finish && !show3D} onclick={() => showPrototype(false)}><Cable size={17} />Schéma 2D</button>
			</nav>
		</div>
		{#if finish}
			<p class="lead">MC-A · Le PCB vient du routage KiCad et la coque du modèle OpenSCAD. Les modules, les câbles et leurs jeux restent à vérifier sur tes pièces.</p>
		{:else}
			<p class="lead">Débranche l’USB avant de modifier les connexions. Le 5 V est réservé au LD2410C et au PMS5003. Tous les signaux sont en logique 3,3 V.</p>
		{/if}
		{#if finish || show3D}
			<div class="mt-5">
				{#key !!finish}
					<Montage {selected} {finish} bind:visible={displayed} />
				{/key}
			</div>
		{:else}
			<div class="filters">
				<a class="button" aria-current={!selected ? 'true' : undefined} href="#cablage">Ensemble</a>
				{#each sensors as part}
					<a class="button" aria-current={selected === part ? 'true' : undefined} href="#cablage-{part.id}">{part.name}{part.id === 'pms5003' ? ' (option)' : ''}</a>
				{/each}
			</div>
			{#if selected}
				<PinGuide module={selected.id} />
				<a class="button primary mt-5" href="#etape-{selected.step}">Brancher le {selected.name} <ArrowRight size={17} /></a>
			{:else}
				<WiringDiagram selectedModule={null} {includePms} onSelect={(module) => location.hash = module ? `cablage-${module}` : 'cablage'} />
			{/if}
		{/if}
		{#if finish}
			<h3>Avant de fabriquer</h3>
			<p>PCB 96 × 60 mm · boîtier d’étude 200 × 120 × 40,2 mm hors vis. Ni le circuit ni l’ajustement des pièces n’ont été testés sur établi. La MC-A utilise une entrée 5 V distincte de l’USB de programmation.</p>
			<a href="#pcb" class="button primary mt-4 mr-4">Gabarit, achats et soudure <ArrowRight size={17} /></a>
			<a href="#etape-15" class="text-link mt-4 inline-block">Étape 15 · Installer et contrôler les mesures</a>
		{:else if shownPins.length}
			<h3>Brochage par module</h3>
			<div class="pin legend" aria-hidden="true">
				<span>Module</span><span>Broche module</span><span>Broche ESP32</span><span>Tension</span><span>Repères</span>
			</div>
			{#each shownPins as pin}
				<div class="pin">
					<strong>{pin.moduleName}</strong>
					<code><small>Module</small>{pin.modulePin}</code>
					<code><small>ESP32</small>{pin.espPin}</code>
					<span>{pin.voltage}</span>
					<span>{pin.notes}</span>
				</div>
			{/each}
		{/if}
		{#if !finish}
			<!-- Key specs & gotchas -->
			<h3>Alimentation et placement</h3>
			<p>Chargeur USB certifié 5 V / 2 A, consommation estimée 0,45 à 0,5 A. Pas de tension secteur exposée. Place un condensateur de 100–470 µF entre 3V3 et GND, bande négative à la masse.</p>
			<p class="mt-2">Bus I²C à 100 kHz, fils de 15 cm maximum. Éloigne le SCD41 et le BME280 de 5 à 10 cm des sources de chaleur. Ne masque ni l’entrée d’air ni le micro. Le radar doit faire face à la pièce sans obstacle métallique.</p>
			<a href="#etape-6" class="text-link mt-4 inline-block">Voir la plaque d’essai et ses rails</a>
		{/if}
	</section>
{:else if section === 'firmware'}
	<!-- Firmware files -->
	<section class="sheet panel space-y-5">
		<h2 class="title">Firmware ESPHome</h2>
		<p>Ces fichiers viennent du dépôt. Enregistre-les dans le même dossier. Copie le modèle en <code>secrets.yaml</code> et renseigne-le uniquement en local. <strong>Flashe le fichier de la pièce</strong>, jamais le fichier partagé.</p>
		<a class="button primary" href="#etape-3">Créer le fichier salon.yaml <ArrowRight size={16} /></a>
		<p class="hint">Compilation validée avec ESPHome 2026.11.2 (ESP-IDF) : RAM statique 56,2 %, flash 67,7 % sans PMS5003 ; 56,5 % et 67,8 % avec. Fonctionnement à vérifier sur matériel réel, notamment la mémoire libre avec le proxy Bluetooth et le micro actifs.</p>
		<CodeBlock code={secretsExample} filename="secrets.yaml.example" downloadName="secrets.yaml.example" />
		<CodeBlock code={multicapteurYaml} filename="multicapteur.yaml" downloadName="multicapteur.yaml" />
		<CodeBlock code={pmsYaml} filename="pms5003.yaml (option)" downloadName="pms5003.yaml" />
	</section>
{:else}
	<section class="sheet panel">
		<h2 class="title">Dépannage</h2>
		<p class="lead">Cherche un symptôme, un capteur ou un message des journaux. Débranche l’USB avant de déplacer un fil.</p>
		<label class="search panel"><Search size={20} /><input bind:value={query} type="search" placeholder="Ex. : Wi-Fi, BME280, 0x77…" aria-label="Rechercher un problème" /></label>
		{#each results as issue}
			<div class="issue">
				<strong><RichText text={issue.problem} /></strong>
				<p><RichText text={issue.fix} /></p>
				<a class="text-link" href="#etape-{issue.step.number}">Étape {issue.step.number} · {issue.step.label}</a>
			</div>
		{:else}
			<p>Aucun résultat. <button type="button" class="text-link" onclick={() => query = ''}>Effacer la recherche</button></p>
		{/each}
	</section>
{/if}

<style>
	section { font-size: 15px; line-height: 1.65; overflow-wrap: anywhere; }
	p { color: var(--body); }
	h3 { font-weight: 800; letter-spacing: -.025em; font-size: 19px; margin: 30px 0 12px; }
	.options, .totals, .filters { display: flex; flex-wrap: wrap; gap: 15px 24px; align-items: center; font-weight: 650; font-size: 14px; margin: 24px 0; }
	.totals { background: var(--subtle); border-radius: 10px; justify-content: space-between; margin: 0; padding: 13px 17px; }
	.hint { font-size: 14px; margin-top: 10px; color: var(--muted); }
	label { display: flex; align-items: center; gap: 10px; }
	input[type=checkbox] { width: 18px; height: 18px; accent-color: var(--accent); }
	.item, .pin { display: grid; grid-template-columns: 20px 62px 1fr 40px 120px; gap: 16px; border-top: 1px solid var(--line); padding: 15px 0; align-items: center; }
	.item:not(:has(.preview)) .item-content { grid-column: 2/4; }
	.item-content p { font-size: 14px; }
	.qty, .price { font: 600 14px var(--font-mono); text-align: right; }
	.qty { color: var(--muted); }
	.filters { gap: 8px; }
	.mode { display: flex; border-radius: 10px; padding: 4px; background: var(--subtle); gap: 4px; }
	.mode :is(a,button) { display: flex; align-items: center; justify-content: center; gap: 7px; font-size: 14px; font-weight: 700; border-radius: 7px; padding: 8px 12px; color: var(--body); }
	.mode :is([aria-pressed=true],[aria-current]) { background: var(--surface); color: var(--accent-text); box-shadow: 0 1px 5px #0002; }
	.mode :is(a,button):hover { color: var(--accent-text); }
	@media (width < 720px) {
		.mode { width: 100%; display: grid; grid-template-columns: 1fr 1fr; }
		.mode :is(a,button) { font-size: clamp(11px, 3.5vw, 14px); padding-inline: 3px; gap: 4px; }
	}
	@media print { .mode { display: none; } }
	.filters a[aria-current] { background: var(--tint); color: var(--accent-text); border-color: var(--accent); }
	.pin { grid-template-columns: 1.1fr 1.2fr 1.5fr 1fr 2.1fr; font-size: 14px; }
	.pin code + code { color: var(--accent-text); font-weight: 600; }
	.pin small { display: none; }
	.legend { font-weight: 750; }
	.search { margin: 22px 0; padding: 12px 16px; border-radius: 10px; max-width: 520px; }
	.search input { width: 100%; }
	.issue { display: grid; gap: 6px; padding: 18px 0; border-top: 1px solid var(--line); }
	.issue a { font-size: 13px; width: fit-content; }
	@media (width < 780px) {
		.item { grid-template-columns: 24px 1fr auto; gap: 8px; align-items: start; }
		.preview { display: none; }
		.item-content { grid-column: 2/-1; }
		.item .qty { grid-column: 2; text-align: left; }
		.pin { grid-template-columns: 1fr 1fr; gap: 6px; }
		.legend { display: none; }
		.pin small { display: block; font-family: var(--font-sans); color: var(--muted); }
		.pin strong, .pin span:last-child { grid-column: 1/-1; }
		.pin span { color: var(--body); }
	}
</style>
