<script lang="ts">
	import CodeBlock from '$lib/components/CodeBlock.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import WiringDiagram from '$lib/components/WiringDiagram.svelte';
	import {
		MULTICAPTEUR_BOM,
		MULTICAPTEUR_PINS,
		MULTICAPTEUR_TUTORIAL
	} from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';
	import multicapteurYaml from '../../../../../projects/multicapteur-esp32/firmware/multicapteur.yaml?raw';
	import pmsYaml from '../../../../../projects/multicapteur-esp32/firmware/pms5003.yaml?raw';
	import secretsExample from '../../../../../projects/multicapteur-esp32/firmware/secrets.yaml.example?raw';

	let includePms = $state(false);
	let unitCount = $state(1);
	let selectedModule = $state<string | null>(null);

	const visibleBom = $derived(
		MULTICAPTEUR_BOM.filter((item) => item.category !== 'pms' || includePms)
	);

	const pricedBom = $derived(visibleBom.filter((item) => item.price !== null));
	const unitTotal = $derived(pricedBom.reduce((acc, i) => acc + (i.price ?? 0) * i.qty, 0));
	const grandTotal = $derived(unitTotal * unitCount);

	const bomIds = $derived(visibleBom.map((i) => i.id));
	const bomChecked = $derived(checklist.countChecked(bomIds));

	const stepIds = MULTICAPTEUR_TUTORIAL.map((s) => s.id);
	const stepsChecked = $derived(checklist.countChecked(stepIds));

	const visiblePins = $derived(
		MULTICAPTEUR_PINS.filter((row) => {
			if (row.optional && !includePms) return false;
			if (selectedModule && row.moduleId !== selectedModule) return false;
			return true;
		})
	);

	function fmtCad(n: number): string {
		return `${n.toFixed(2).replace('.', ',')} $ CA`;
	}

	function badgeClass(status: string): string {
		if (status === 'verified')
			return 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300';
		if (status === 'warning')
			return 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300';
		if (status === 'optional')
			return 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300';
		return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300';
	}

	const sections = [
		{ id: 'overview', label: 'Vue d’ensemble' },
		{ id: 'achats', label: 'Quoi acheter' },
		{ id: 'cablage', label: 'Câblage & Broches' },
		{ id: 'tutoriel', label: 'Tutoriel complet' },
		{ id: 'firmware', label: 'Firmware ESPHome' }
	];
</script>

<svelte:head>
	<title>Multicapteur ESP32 — Hardware Journey</title>
</svelte:head>

<div class="space-y-8">
	<!-- Hero -->
	<section id="overview" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="max-w-3xl space-y-2">
				<a href="/" class="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400">← Tous les projets</a>
				<div class="flex flex-wrap items-center gap-2">
					<h1 class="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
						Multicapteur ESP32 par pièce
					</h1>
					<span class="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300">
						Design prêt
					</span>
				</div>
				<p class="text-sm leading-relaxed text-stone-600 dark:text-slate-300">
					Boîtier capteur complet sur secteur 5 V USB avec <strong>ESPHome (esp-idf)</strong> et <strong>Home Assistant</strong> : présence mmWave (LD2410C), température/humidité/pression (BME280), CO2 (SCD41), luminosité (BH1750), bruit ambiant (INMP441), particules fines en option (PMS5003) et proxy Bluetooth actif.
				</p>
			</div>
			<div class="grid grid-cols-2 gap-2 text-xs">
				<div class="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
					<div class="text-stone-500 dark:text-slate-400">RAM statique</div>
					<div class="font-mono text-sm font-bold text-stone-900 dark:text-white">56,5 %</div>
				</div>
				<div class="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
					<div class="text-stone-500 dark:text-slate-400">Flash</div>
					<div class="font-mono text-sm font-bold text-stone-900 dark:text-white">67,8 %</div>
				</div>
				<div class="col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
					Compilé OK · ESPHome 2026.11.2 (esp-idf)
				</div>
			</div>
		</div>

		<!-- Sub-navigation -->
		<div class="mt-5 flex flex-wrap gap-1.5 border-t border-stone-100 pt-4 dark:border-slate-800">
			{#each sections as s}
				<a
					href="#{s.id}"
					class="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300"
				>
					{s.label}
				</a>
			{/each}
		</div>
	</section>

	<!-- Key specs & gotchas -->
	<section class="grid gap-4 md:grid-cols-2">
		<div class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-bold text-stone-900 dark:text-white">Carte & Architecture</h2>
			<ul class="mt-3 space-y-2 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
				<li><strong>ESP32-WROOM-32 DevKit V1 (38 broches)</strong> : assez de GPIO pour I2C + 2 UART + I2S sans toucher aux broches de boot (0, 2, 5, 12, 15), flash (6–11) ni entrées seules (34–39).</li>
				<li><strong>Framework esp-idf</strong> : recommandé par ESPHome pour <code class="font-mono">bluetooth_proxy</code> (moins de RAM qu’Arduino).</li>
				<li><strong>Stabilité BLE + audio</strong> : surveiller <code class="font-mono">Heap libre</code> et l’uptime. Scan passif activé, <code class="font-mono">connection_slots: 3</code> (~1 Ko/slot), pas de <code class="font-mono">web_server</code>.</li>
				<li><strong>Plan B si manque de RAM</strong> : passer sur ESP32-S3 (N8R2/N16R8, PSRAM) — attention broches 35–37 réservées en PSRAM octal (et GPIO16/17 sur ESP32-WROVER).</li>
				<li><strong>Découplage 3,3 V & I2C</strong> : ajouter un condensateur 100–470 µF sur 3V3/GND (pics Wi-Fi + SCD41 ~200 mA) et garder les fils I2C ≤ 15 cm (pull-up multiples en parallèle).</li>
			</ul>
		</div>

		<div class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-bold text-stone-900 dark:text-white">Points d’attention capteurs & sécurité</h2>
			<ul class="mt-3 space-y-2 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
				<li><strong>SCD41 &gt; SCD40</strong> : mode <code class="font-mono">low_power_periodic</code> (moins d’auto-échauffement) et pression compensée automatiquement depuis le BME280.</li>
				<li><strong>Piège BME280 / BMP280</strong> : si <code class="font-mono">0x76</code> est détecté mais que ESPHome logue <code class="font-mono">Wrong chip ID or no response</code>, c’est un BMP280 (sans humidité) : passer en <code class="font-mono">bmp280_i2c</code>.</li>
				<li><strong>Niveau sonore INMP441</strong> : <code class="font-mono">spl_offset: 120</code> donne des dB SPL approximatifs non pondérés A (plancher ≈ 33 dB, lissage 30 s). À calibrer au sonomètre.</li>
				<li class="rounded-lg border border-red-200 bg-red-50/70 p-2 text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
					<strong>Alimentation 5 V uniquement :</strong> chargeur USB 5 V certifié CSA/UL ≥ 1 A (2 A conseillé, conso ~0,45–0,5 A / 2,5 W). <strong>Jamais de 120 V exposé</strong> ni de module HLK-PM01 (600 mA trop juste).
				</li>
			</ul>
		</div>
	</section>

	<!-- Shopping list -->
	<section id="achats" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div>
				<h2 class="text-lg font-bold text-stone-900 dark:text-white">Quoi acheter (BOM interactive)</h2>
				<p class="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
					Vrais prix panier AliExpress Choice en $ CA (port gratuit, hors Welcome Deal unique de −8,52 $ sur le SCD41).
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-3">
				<label class="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800">
					<input type="checkbox" bind:checked={includePms} class="h-4 w-4 rounded accent-sky-500" />
					<span>Option PMS5003 (+20,58 $)</span>
				</label>

				<div class="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
					<span class="text-stone-500 dark:text-slate-400">Pièces :</span>
					<button
						type="button"
						onclick={() => (unitCount = Math.max(1, unitCount - 1))}
						class="h-6 w-6 rounded-md bg-white font-bold shadow-2xs hover:bg-stone-100 dark:bg-slate-900 dark:hover:bg-slate-700"
					>−</button>
					<span class="w-5 text-center font-mono font-bold">{unitCount}</span>
					<button
						type="button"
						onclick={() => (unitCount = Math.min(10, unitCount + 1))}
						class="h-6 w-6 rounded-md bg-white font-bold shadow-2xs hover:bg-stone-100 dark:bg-slate-900 dark:hover:bg-slate-700"
					>+</button>
				</div>
			</div>
		</div>

		<!-- Totals bar -->
		<div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-500/30 dark:bg-sky-500/10">
			<div class="flex flex-wrap items-baseline gap-x-6 gap-y-1">
				<div>
					<span class="text-xs text-stone-600 dark:text-slate-300">Total indicatif ({unitCount} {unitCount > 1 ? 'unités' : 'unité'}) :</span>
					<span class="ml-2 font-mono text-lg font-bold text-stone-900 dark:text-white">{fmtCad(grandTotal)}</span>
					{#if unitCount > 1}
						<span class="ml-1.5 font-mono text-xs text-stone-500 dark:text-slate-400">({fmtCad(unitTotal)} / unité)</span>
					{/if}
				</div>
				<div class="text-xs text-stone-600 dark:text-slate-300">
					Progression : <strong class="font-mono">{bomChecked}/{visibleBom.length}</strong> cochés
				</div>
			</div>
			<div class="flex items-center gap-2">
				<a href="/outillage" class="text-xs font-medium text-sky-700 hover:underline dark:text-sky-300">
					Besoin d’outillage ? →
				</a>
				{#if bomChecked > 0}
					<button
						type="button"
						onclick={() => checklist.resetKeys(MULTICAPTEUR_BOM.map((i) => i.id))}
						class="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
					>
						Réinitialiser
					</button>
				{/if}
			</div>
		</div>

		<!-- Table -->
		<div class="mt-4 overflow-x-auto">
			<table class="w-full min-w-[720px] border-collapse text-left text-xs">
				<thead>
					<tr class="border-b border-stone-200 text-stone-500 dark:border-slate-800 dark:text-slate-400">
						<th class="w-10 py-2.5 pr-2">Pris</th>
						<th class="py-2.5 pr-3">Composant</th>
						<th class="w-16 py-2.5 pr-3 text-center">Qté</th>
						<th class="w-36 py-2.5 pr-3">Prix indicatif</th>
						<th class="w-44 py-2.5">Statut</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100 dark:divide-slate-800/80">
					{#each visibleBom as item (item.id)}
						{@const done = checklist.isChecked(item.id)}
						<tr class={done ? 'bg-emerald-50/40 dark:bg-emerald-500/5' : ''}>
							<td class="py-3 pr-2 align-top">
								<input
									type="checkbox"
									checked={done}
									onchange={() => checklist.toggle(item.id)}
									aria-label={item.name}
									class="mt-0.5 h-4 w-4 cursor-pointer rounded accent-emerald-600"
								/>
							</td>
							<td class="py-3 pr-3 align-top">
								<div class="font-semibold {done ? 'line-through opacity-60' : 'text-stone-900 dark:text-slate-100'}">
									{#if item.url}
										<a href={item.url} target="_blank" rel="noreferrer" class="hover:text-sky-600 hover:underline dark:hover:text-sky-400">
											{item.name} ↗
										</a>
									{:else}
										{item.name}
									{/if}
								</div>
								<div class="mt-0.5 text-[11px] text-stone-500 dark:text-slate-400">{item.role}</div>
								{#if item.warning}
									<div class="mt-1 rounded-md border border-amber-200 bg-amber-50/70 px-2 py-1 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
										{item.warning}
									</div>
								{/if}
							</td>
							<td class="py-3 pr-3 text-center align-top font-mono font-semibold">
								{item.qty * unitCount}
							</td>
							<td class="py-3 pr-3 align-top">
								{#if item.price !== null}
									<div class="font-mono font-semibold text-stone-900 dark:text-slate-100">
										{fmtCad(item.price * item.qty * unitCount)}
									</div>
								{:else}
									<div class="font-mono text-stone-400">—</div>
								{/if}
								{#if item.priceNote}
									<div class="mt-0.5 text-[10px] text-stone-500 dark:text-slate-400">{item.priceNote}</div>
								{/if}
							</td>
							<td class="py-3 align-top">
								<span class="inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium {badgeClass(item.status)}">
									{item.statusLabel}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- Wiring & pinout -->
	<section id="cablage" class="scroll-mt-24 space-y-4">
		<WiringDiagram
			{selectedModule}
			{includePms}
			onSelect={(id) => (selectedModule = id)}
		/>

		<div class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-base font-bold text-stone-900 dark:text-white">
					Tableau de brochage (ESP32 DevKit V1)
					{#if selectedModule}
						<span class="ml-1 font-mono text-xs font-normal text-sky-600 dark:text-sky-400">— filtre : {selectedModule}</span>
					{/if}
				</h2>
				<span class="text-xs text-stone-500 dark:text-slate-400">Bus I2C à 100 kHz, fils courts</span>
			</div>

			<div class="overflow-x-auto">
				<table class="w-full min-w-[640px] border-collapse text-left text-xs">
					<thead>
						<tr class="border-b border-stone-200 text-stone-500 dark:border-slate-800 dark:text-slate-400">
							<th class="py-2 pr-3">Module</th>
							<th class="py-2 pr-3">Broche module</th>
							<th class="py-2 pr-3">Broche ESP32</th>
							<th class="py-2 pr-3">Tension</th>
							<th class="py-2">Notes</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-stone-100 dark:divide-slate-800/80">
						{#each visiblePins as row}
							<tr class="hover:bg-stone-50 dark:hover:bg-slate-800/40">
								<td class="py-2 pr-3 font-semibold text-stone-900 dark:text-slate-100">{row.moduleName}</td>
								<td class="py-2 pr-3 font-mono">{row.modulePin}</td>
								<td class="py-2 pr-3 font-mono font-semibold text-sky-700 dark:text-sky-300">{row.espPin}</td>
								<td class="py-2 pr-3 font-mono {row.voltage.startsWith('5') ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-stone-600 dark:text-slate-300'}">
									{row.voltage}
								</td>
								<td class="py-2 text-stone-500 dark:text-slate-400">{row.notes}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<div class="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
				<strong>Règles de placement dans le boîtier :</strong> déporter BME280 et SCD41 au bout de fils (≥ 5–10 cm) loin de l’ESP32, du LD2410C et du PMS5003 (chaleur) · SCD41 et PMS5003 avec circulation d’air · BH1750 face à la lumière · trou du micro INMP441 dégagé · LD2410C face à la pièce, jamais derrière du métal.
			</div>
		</div>
	</section>

	<!-- Step-by-step tutorial -->
	<section id="tutoriel" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
			<div>
				<h2 class="text-lg font-bold text-stone-900 dark:text-white">
					Tutoriel complet étape par étape ({stepsChecked}/{MULTICAPTEUR_TUTORIAL.length})
				</h2>
				<p class="text-xs text-stone-500 dark:text-slate-400">
					De la réception des colis à l’installation : flasher la carte seule, puis ajouter et vérifier les capteurs un par un.
				</p>
			</div>
			{#if stepsChecked > 0}
				<button
					type="button"
					onclick={() => checklist.resetKeys(stepIds)}
					class="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
				>
					Réinitialiser la progression
				</button>
			{/if}
		</div>

		<div class="mb-5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs leading-relaxed text-sky-950 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-100">
			<strong>Règles d’or :</strong> débrancher l’USB avant de toucher au câblage · un seul capteur à la fois, vérifié avant de passer au suivant · 5 V uniquement pour le LD2410C et le PMS5003, tout le reste en 3,3 V. · les commandes utilisent <code class="font-mono">salon.yaml</code> : pour une autre pièce, utiliser son fichier (<code class="font-mono">chambre.yaml</code>…).
		</div>

		<ol class="space-y-4">
			{#each MULTICAPTEUR_TUTORIAL as step, i (step.id)}
				{@const done = checklist.isChecked(step.id)}
				{#if step.phase && step.phase !== MULTICAPTEUR_TUTORIAL[i - 1]?.phase}
					<li class="list-none pt-2 first:pt-0">
						<h3 class="text-xs font-bold tracking-wide text-sky-700 uppercase dark:text-sky-300">{step.phase}</h3>
					</li>
				{/if}
				<li
					class="rounded-xl border p-4 transition {done
						? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-500/30 dark:bg-emerald-500/5'
						: 'border-stone-200 bg-stone-50/60 dark:border-slate-800 dark:bg-slate-950/40'}"
				>
					<div class="flex items-start gap-3">
						<input
							type="checkbox"
							checked={done}
							onchange={() => checklist.toggle(step.id)}
							aria-label={step.title}
							class="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-emerald-600"
						/>
						<div class="min-w-0 flex-1 space-y-2.5">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<h3 class="text-sm font-bold {done ? 'line-through opacity-70' : 'text-stone-900 dark:text-white'}">
									<span class="mr-1.5 font-mono text-sky-600 dark:text-sky-400">{step.number}.</span>
									{step.title}
								</h3>
								<span class="rounded-full border border-stone-200 bg-white px-2 py-0.5 font-mono text-[10px] text-stone-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
									{step.duration}
								</span>
							</div>
							<p class="text-xs text-stone-600 dark:text-slate-300"><RichText text={step.summary} /></p>
							{#if step.needs}
								<div class="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
									<div class="mb-1 font-semibold text-stone-900 dark:text-white">Il te faut</div>
									<ul class="list-disc space-y-0.5 pl-4">
										{#each step.needs as n}
											<li><RichText text={n} /></li>
										{/each}
									</ul>
								</div>
							{/if}
							<ol class="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-stone-700 marker:font-mono marker:text-stone-400 dark:text-slate-300">
								{#each step.details as d}
									<li><RichText text={d} /></li>
								{/each}
							</ol>
							{#if step.command}
								<CodeBlock code={step.command} maxHeight="max-h-72" />
							{/if}
							{#if step.check}
								<div class="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
									<div class="mb-1 font-semibold">C’est bon si…</div>
									<ul class="list-disc space-y-0.5 pl-4">
										{#each step.check as c}
											<li><RichText text={c} /></li>
										{/each}
									</ul>
								</div>
							{/if}
							{#if step.troubleshooting}
								<details class="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
									<summary class="cursor-pointer font-semibold text-stone-900 dark:text-white">Si ça ne marche pas</summary>
									<dl class="mt-2 space-y-1.5">
										{#each step.troubleshooting as t}
											<div>
												<dt class="font-medium text-stone-900 dark:text-slate-100"><RichText text={t.problem} /></dt>
												<dd class="text-stone-600 dark:text-slate-400"><RichText text={t.fix} /></dd>
											</div>
										{/each}
									</dl>
								</details>
							{/if}
							{#if step.warning}
								<div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
									<strong>Attention :</strong> <RichText text={step.warning} />
								</div>
							{/if}
						</div>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Firmware files -->
	<section id="firmware" class="scroll-mt-24 space-y-4">
		<div>
			<h2 class="text-lg font-bold text-stone-900 dark:text-white">Fichiers firmware ESPHome</h2>
			<p class="text-xs text-stone-500 dark:text-slate-400">
				Chargés directement depuis <code class="font-mono">projects/multicapteur-esp32/firmware/</code> dans le repo Git.
			</p>
		</div>

		<CodeBlock
			code={secretsExample}
			filename="projects/multicapteur-esp32/firmware/secrets.yaml.example"
			downloadName="secrets.yaml.example"
			maxHeight="max-h-40"
		/>

		<CodeBlock
			code={multicapteurYaml}
			filename="projects/multicapteur-esp32/firmware/multicapteur.yaml"
			downloadName="multicapteur.yaml"
			maxHeight="max-h-[34rem]"
		/>

		<CodeBlock
			code={pmsYaml}
			filename="projects/multicapteur-esp32/firmware/pms5003.yaml"
			downloadName="pms5003.yaml"
			maxHeight="max-h-72"
		/>
	</section>
</div>
