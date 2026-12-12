<script lang="ts">
	import ElevationProfile from '$lib/components/ElevationProfile.svelte';
	import SolarChart from '$lib/components/SolarChart.svelte';
	import {
		BASSIN_BOM,
		BASSIN_OPEN_QUESTIONS,
		BASSIN_SCENARIOS,
		BASSIN_TUTORIAL,
		computeBassinScenarioTotal,
		type BassinScenarioId
	} from '$lib/data/projects';
	import { checklist } from '$lib/stores/checklist.svelte';
	import orthoImg from '../../../../../projects/niveau-bassin/assets/terrain/ortho.jpg';

	let selectedScenario = $state<BassinScenarioId>('C');
	let cadenceMin = $state(15);
	let batteryCount = $state(2);

	const activeScenario = $derived(
		BASSIN_SCENARIOS.find((s) => s.id === selectedScenario) ?? BASSIN_SCENARIOS[0]
	);

	const visibleBom = $derived(
		BASSIN_BOM.filter((item) => (item.qtyByScenario[selectedScenario] ?? 0) > 0)
	);

	const bomTotal = $derived(computeBassinScenarioTotal(selectedScenario));

	const bomIds = $derived(visibleBom.map((i) => i.id));
	const bomChecked = $derived(checklist.countChecked(bomIds));

	const stepIds = BASSIN_TUTORIAL.map((s) => s.id);
	const stepsChecked = $derived(checklist.countChecked(stepIds));

	const questionIds = BASSIN_OPEN_QUESTIONS.map((q) => q.id);
	const questionsChecked = $derived(checklist.countChecked(questionIds));

	// Autonomy model from README: deep sleep ~40 uA (~0.96 mAh/day) + 0.033 mAh per wake/measure/TX cycle
	const cyclesPerDay = $derived(1440 / cadenceMin);
	const dailyMah = $derived(0.96 + cyclesPerDay * 0.033);
	const totalMah = $derived(batteryCount * 3400);
	const theoreticalDays = $derived(totalMah / dailyMah);
	const practicalMonths = $derived((theoreticalDays * 0.65) / 30.4);

	function fmtEur(n: number): string {
		return `${n.toFixed(2).replace('.', ',')} €`;
	}

	const sections = [
		{ id: 'terrain', label: 'Terrain & Radio' },
		{ id: 'achats', label: 'Scénarios & Achats' },
		{ id: 'comparatifs', label: 'Capteurs & Autonomie' },
		{ id: 'tutoriel', label: 'Plan de montage' },
		{ id: 'questions', label: 'Questions terrain' }
	];
</script>

<svelte:head>
	<title>Niveau Bassin LoRa — Hardware Journey</title>
</svelte:head>

<div class="space-y-8">
	<!-- Hero -->
	<section id="terrain" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="max-w-3xl space-y-2">
				<a href="/projets/" class="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400">← Tous les projets</a>
				<div class="flex flex-wrap items-center gap-2">
					<h1 class="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
						Niveau d’eau du bassin — LoRa solaire
					</h1>
					<span class="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
						Étude & sourcing
					</span>
				</div>
				<p class="text-sm leading-relaxed text-stone-600 dark:text-slate-300">
					Télémesure autonome du bassin à Alpes du Sud (209 m, +26,7 m de dénivelé, bande boisée) en <strong>LoRa P2P 868 MHz (SX1262)</strong> + sonde ultrasons IP67 <strong>A02YYUW</strong>, relayée par ESPHome vers Home Assistant (<code class="font-mono">homeassistant</code>, Raspberry Pi 4).
				</p>
			</div>

			<div class="grid grid-cols-2 gap-2 text-xs">
				<div class="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
					<div class="text-stone-500 dark:text-slate-400">Distance / Cap</div>
					<div class="font-mono text-sm font-bold text-stone-900 dark:text-white">209 m · 73° ENE</div>
				</div>
				<div class="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
					<div class="text-stone-500 dark:text-slate-400">Dénivelé IGN</div>
					<div class="font-mono text-sm font-bold text-stone-900 dark:text-white">+26,7 m (7,3°)</div>
				</div>
				<div class="col-span-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-[11px] font-medium text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
					Cible : homeassistant (Pi 4 · homeassistant.local)
				</div>
			</div>
		</div>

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

	<!-- Interactive Elevation Profile -->
	<ElevationProfile />

	<!-- Orthophoto + Link budget & HA integration -->
	<section class="grid gap-4 lg:grid-cols-2">
		<div class="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900">
			<div class="border-b border-stone-100 px-4 py-3 dark:border-slate-800">
				<h2 class="text-sm font-bold text-stone-900 dark:text-white">Orthophoto IGN du site</h2>
				<p class="text-xs text-stone-500 dark:text-slate-400">
					Bande boisée dense ~80–100 m côté maison, puis prairie/lande à arbres épars jusqu’au bassin.
				</p>
			</div>
			<img
				src={orthoImg}
				alt="Orthophoto IGN entre la maison et le bassin sur site"
				class="h-64 w-full object-cover"
			/>
			<div class="grid grid-cols-2 gap-2 p-3 text-[11px] text-stone-600 dark:text-slate-400">
				<div>
					<strong class="text-stone-800 dark:text-slate-200">Maison :</strong>
					<code class="font-mono">[lat], [lon]</code> (709,7 m)
				</div>
				<div>
					<strong class="text-stone-800 dark:text-slate-200">Bassin :</strong>
					<code class="font-mono">[lat], [lon]</code> (736,5 m)
				</div>
			</div>
		</div>

		<div class="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-bold text-stone-900 dark:text-white">Bilan de liaison LoRa 868 MHz & récepteur maison</h2>
			<dl class="grid grid-cols-2 gap-2.5 text-xs">
				<div class="rounded-lg border border-stone-100 bg-stone-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
					<dt class="text-stone-500 dark:text-slate-400">Perte espace libre</dt>
					<dd class="mt-0.5 font-mono font-bold">~78 dB (209 m)</dd>
				</div>
				<div class="rounded-lg border border-stone-100 bg-stone-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
					<dt class="text-stone-500 dark:text-slate-400">Forêt + diffraction</dt>
					<dd class="mt-0.5 font-mono font-bold">+20 à +40 dB (est.)</dd>
				</div>
				<div class="rounded-lg border border-stone-100 bg-stone-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
					<dt class="text-stone-500 dark:text-slate-400">Réception @ 14 dBm</dt>
					<dd class="mt-0.5 font-mono font-bold">−100 à −120 dBm</dd>
				</div>
				<div class="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
					<dt class="text-emerald-800 dark:text-emerald-300">Marge SX1262 (SF9–10)</dt>
					<dd class="mt-0.5 font-mono font-bold text-emerald-900 dark:text-emerald-200">10–30 dB (−132 dBm)</dd>
				</div>
			</dl>

			<ul class="space-y-1.5 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
				<li><strong>Duty cycle ETSI 868 MHz :</strong> 868,0–868,6 MHz = 1 % / 25 mW (14 dBm). Un paquet de 12 octets en SF9 dure ~0,15 s → un envoi toutes les 5–15 min reste très loin de 1 %.</li>
				<li><strong>Récepteur maison :</strong> carte Heltec V3 sous ESPHome (<code class="font-mono">sx126x</code> / <code class="font-mono">on_packet</code>), reliée en Wi-Fi à <code class="font-mono"><WIFI_SSID></code> vers <code class="font-mono">homeassistant</code> (Raspberry Pi 4, <code class="font-mono">192.168.1.113</code>).</li>
				<li><strong>Alimentation récepteur :</strong> utiliser un <strong>chargeur USB 5 V dédié</strong> (ne pas alimenter sur le Pi 4, afin d’éviter les chutes de tension et de placer l’antenne en hauteur côté ENE).</li>
			</ul>
		</div>
	</section>

	<!-- Solar chart -->
	<SolarChart />

	<!-- Scenarios & Interactive BOM -->
	<section id="achats" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="mb-4">
			<h2 class="text-lg font-bold text-stone-900 dark:text-white">Scénarios d’architecture & liste d’achats</h2>
			<p class="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
				Sélectionne un scénario pour filtrer les composants et recalculer le budget (€ TTC livrés en France, AliExpress).
			</p>
		</div>

		<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each BASSIN_SCENARIOS as sc (sc.id)}
				{@const active = selectedScenario === sc.id}
				<button
					type="button"
					onclick={() => (selectedScenario = sc.id)}
					class="flex flex-col justify-between rounded-xl border p-3.5 text-left transition {active
						? 'border-sky-500 bg-sky-50/70 ring-1 ring-sky-500 dark:bg-sky-500/15'
						: 'border-stone-200 bg-stone-50/50 hover:border-stone-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-slate-700'}"
				>
					<div>
						<div class="flex items-center justify-between gap-2">
							<span class="font-mono text-xs font-bold text-sky-700 dark:text-sky-300">Scénario {sc.id}</span>
							{#if sc.badge}
								<span class="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
									{sc.badge}
								</span>
							{/if}
						</div>
						<div class="mt-1 font-mono text-lg font-bold text-stone-900 dark:text-white">
							~{Math.round(computeBassinScenarioTotal(sc.id))} €
						</div>
						<p class="mt-1 text-[11px] leading-snug text-stone-600 dark:text-slate-300">{sc.summary}</p>
					</div>
				</button>
			{/each}
		</div>

		<!-- Active scenario pros/cons -->
		<div class="mt-4 grid gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
			<div>
				<div class="font-semibold text-emerald-700 dark:text-emerald-400">Avantages ({activeScenario.name})</div>
				<ul class="mt-1.5 space-y-1 text-stone-600 dark:text-slate-300">
					{#each activeScenario.pros as pro}
						<li>+ {pro}</li>
					{/each}
				</ul>
			</div>
			<div>
				<div class="font-semibold text-amber-700 dark:text-amber-400">Points d’attention</div>
				<ul class="mt-1.5 space-y-1 text-stone-600 dark:text-slate-300">
					{#each activeScenario.cons as con}
						<li>− {con}</li>
					{/each}
				</ul>
			</div>
		</div>

		<!-- BOM summary bar -->
		<div class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-500/30 dark:bg-sky-500/10">
			<div class="flex flex-wrap items-baseline gap-x-6 gap-y-1">
				<div>
					<span class="text-xs text-stone-600 dark:text-slate-300">Total pièces scénario {selectedScenario} :</span>
					<span class="ml-2 font-mono text-lg font-bold text-stone-900 dark:text-white">{fmtEur(bomTotal)}</span>
				</div>
				<div class="text-xs text-stone-600 dark:text-slate-300">
					Progression : <strong class="font-mono">{bomChecked}/{visibleBom.length}</strong> cochés
				</div>
			</div>
			{#if bomChecked > 0}
				<button
					type="button"
					onclick={() => checklist.resetKeys(BASSIN_BOM.map((i) => i.id))}
					class="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
				>
					Réinitialiser
				</button>
			{/if}
		</div>

		<!-- BOM Table -->
		<div class="mt-4 overflow-x-auto">
			<table class="w-full min-w-[680px] border-collapse text-left text-xs">
				<thead>
					<tr class="border-b border-stone-200 text-stone-500 dark:border-slate-800 dark:text-slate-400">
						<th class="w-10 py-2.5 pr-2">Pris</th>
						<th class="py-2.5 pr-3">Pièce</th>
						<th class="w-16 py-2.5 pr-3 text-center">Qté</th>
						<th class="w-32 py-2.5 pr-3">Sous-total</th>
						<th class="w-28 py-2.5">Statut</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-stone-100 dark:divide-slate-800/80">
					{#each visibleBom as item (item.id)}
						{@const qty = item.qtyByScenario[selectedScenario] ?? 0}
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
								{#if item.notes}
									<div class="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300/90">{item.notes}</div>
								{/if}
							</td>
							<td class="py-3 pr-3 text-center align-top font-mono font-semibold">{qty}</td>
							<td class="py-3 pr-3 align-top font-mono font-semibold text-stone-900 dark:text-slate-100">
								{#if item.unitPrice !== null}
									{fmtEur(item.unitPrice * qty + (item.shipping ?? 0))}
									{#if item.shipping}
										<div class="text-[10px] font-normal text-stone-500">dont {fmtEur(item.shipping)} port</div>
									{/if}
								{:else}
									<span class="font-normal text-stone-400">À prévoir</span>
								{/if}
							</td>
							<td class="py-3 align-top">
								<span
									class="inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium {item.status === 'verified'
										? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
										: item.status === 'accessory'
											? 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
											: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'}"
								>
									{item.status === 'verified' ? 'Vérifié' : item.status === 'accessory' ? 'Accessoire' : 'À vérifier'}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- Radio, sensors & autonomy calculator -->
	<section id="comparatifs" class="scroll-mt-24 grid gap-4 lg:grid-cols-2">
		<div class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-bold text-stone-900 dark:text-white">Comparatif technologies radio</h2>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full border-collapse text-left text-xs">
					<thead>
						<tr class="border-b border-stone-200 text-stone-500 dark:border-slate-800 dark:text-slate-400">
							<th class="py-2 pr-2">Option</th>
							<th class="py-2 pr-2">Verdict</th>
							<th class="py-2">Synthèse</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-stone-100 dark:divide-slate-800/80">
						<tr>
							<td class="py-2 pr-2 font-semibold">LoRa P2P 868 MHz</td>
							<td class="py-2 pr-2 font-semibold text-emerald-600 dark:text-emerald-400">Recommandé</td>
							<td class="py-2 text-stone-600 dark:text-slate-300">SX1262 SF9–10, marge 10–30 dB, ESPHome natif</td>
						</tr>
						<tr>
							<td class="py-2 pr-2 font-semibold">LoRaWAN</td>
							<td class="py-2 pr-2 text-amber-600 dark:text-amber-400">Possible</td>
							<td class="py-2 text-stone-600 dark:text-slate-300">Passerelle locale requise (TTN/Helium non vérifié)</td>
						</tr>
						<tr>
							<td class="py-2 pr-2 font-semibold">Wi-Fi / ESP-NOW</td>
							<td class="py-2 pr-2 text-red-600 dark:text-red-400">Non</td>
							<td class="py-2 text-stone-600 dark:text-slate-300">2,4 GHz bloqué par bois + relief, ≥ 80 mA</td>
						</tr>
						<tr>
							<td class="py-2 pr-2 font-semibold">Zigbee / Thread</td>
							<td class="py-2 pr-2 text-red-600 dark:text-red-400">Non</td>
							<td class="py-2 text-stone-600 dark:text-slate-300">10–30 m en forêt, pas de secteur pour répéteurs</td>
						</tr>
						<tr>
							<td class="py-2 pr-2 font-semibold">4G / LTE-M</td>
							<td class="py-2 pr-2 text-stone-500">Non vérifié</td>
							<td class="py-2 text-stone-600 dark:text-slate-300">2 antennes commune (Bouygues/SFR), coût SIM</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<!-- Interactive autonomy calculator -->
		<div class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
			<h2 class="text-sm font-bold text-stone-900 dark:text-white">Estimateur d’autonomie (sans solaire)</h2>
			<p class="mt-1 text-xs text-stone-500 dark:text-slate-400">
				Hypothèses Heltec Stick Lite V3 : deep sleep 40 µA + 0,033 mAh par cycle mesure/émission LoRa, facteur pratique 65 %.
			</p>

			<div class="mt-4 space-y-3">
				<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span class="font-medium">Cadence d’envoi :</span>
					<div class="flex gap-1.5">
						{#each [5, 15, 30, 60] as m}
							<button
								type="button"
								onclick={() => (cadenceMin = m)}
								class="rounded-lg border px-2.5 py-1 font-mono font-semibold transition {cadenceMin === m
									? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
									: 'border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-300'}"
							>
								{m} min
							</button>
						{/each}
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span class="font-medium">Accus 18650 (3400 mAh) :</span>
					<div class="flex gap-1.5">
						{#each [1, 2] as n}
							<button
								type="button"
								onclick={() => (batteryCount = n)}
								class="rounded-lg border px-3 py-1 font-mono font-semibold transition {batteryCount === n
									? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
									: 'border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-300'}"
							>
								{n}×18650 ({n * 3400} mAh)
							</button>
						{/each}
					</div>
				</div>

				<div class="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
					<div class="rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
						<div class="text-stone-500 dark:text-slate-400">Conso / jour</div>
						<div class="mt-0.5 font-mono text-sm font-bold">{dailyMah.toFixed(1)} mAh</div>
					</div>
					<div class="rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
						<div class="text-stone-500 dark:text-slate-400">Théorique</div>
						<div class="mt-0.5 font-mono text-sm font-bold">{(theoreticalDays / 30.4).toFixed(0)} mois</div>
					</div>
					<div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
						<div class="text-emerald-800 dark:text-emerald-300">Pratique (~65 %)</div>
						<div class="mt-0.5 font-mono text-sm font-bold text-emerald-900 dark:text-emerald-200">
							{practicalMonths >= 12 ? `${(practicalMonths / 12).toFixed(1)} ans` : `${practicalMonths.toFixed(0)} mois`}
						</div>
					</div>
				</div>
				<p class="mt-3 text-[11px] text-amber-700 dark:text-amber-300/90">
					<strong>Impact d’une fuite en deep sleep :</strong> à 1 mA de fuite (~24 mAh/j), l’autonomie tombe à ~{Math.max(1, Math.round(((totalMah * 0.65) / (24 + cyclesPerDay * 0.033)) / 30.4))} mois → la mesure au multimètre (µA) à l’étape 4 est indispensable.
				</p>
			</div>
		</div>
	</section>

	<!-- Step-by-step prototyping tutorial -->
	<section id="tutoriel" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
			<div>
				<h2 class="text-lg font-bold text-stone-900 dark:text-white">
					Plan de prototypage & mise en service ({stepsChecked}/{BASSIN_TUTORIAL.length})
				</h2>
				<p class="text-xs text-stone-500 dark:text-slate-400">
					Étapes dans l’ordre pour valider la liaison radio avant d’installer le coffret définitif au bassin.
				</p>
			</div>
			{#if stepsChecked > 0}
				<button
					type="button"
					onclick={() => checklist.resetKeys(stepIds)}
					class="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
				>
					Réinitialiser
				</button>
			{/if}
		</div>

		<ol class="space-y-4">
			{#each BASSIN_TUTORIAL as step (step.id)}
				{@const done = checklist.isChecked(step.id)}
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
						<div class="min-w-0 flex-1 space-y-2">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<h3 class="text-sm font-bold {done ? 'line-through opacity-70' : 'text-stone-900 dark:text-white'}">
									<span class="mr-1.5 font-mono text-sky-600 dark:text-sky-400">{step.number}.</span>
									{step.title}
								</h3>
								<span class="rounded-full border border-stone-200 bg-white px-2 py-0.5 font-mono text-[10px] text-stone-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
									{step.duration}
								</span>
							</div>
							<p class="text-xs text-stone-600 dark:text-slate-300">{step.summary}</p>
							<ul class="space-y-1.5 text-xs leading-relaxed text-stone-700 dark:text-slate-300">
								{#each step.details as d}
									<li class="flex items-start gap-2">
										<span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400 dark:bg-slate-500"></span>
										<span>{d}</span>
									</li>
								{/each}
							</ul>
							{#if step.warning}
								<div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
									<strong>Attention :</strong> {step.warning}
								</div>
							{/if}
						</div>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Open questions checklist -->
	<section id="questions" class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
		<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
			<div>
				<h2 class="text-base font-bold text-stone-900 dark:text-white">
					Points à vérifier sur place sur site ({questionsChecked}/{BASSIN_OPEN_QUESTIONS.length})
				</h2>
				<p class="text-xs text-stone-500 dark:text-slate-400">
					À cocher lors du prochain passage au bassin pour figer la mécanique et la calibration.
				</p>
			</div>
		</div>

		<div class="grid gap-2.5 sm:grid-cols-2">
			{#each BASSIN_OPEN_QUESTIONS as q (q.id)}
				{@const done = checklist.isChecked(q.id)}
				<label
					class="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition {done
						? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-500/30 dark:bg-emerald-500/5'
						: 'border-stone-200 bg-stone-50/50 hover:bg-stone-100/70 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-800/40'}"
				>
					<input
						type="checkbox"
						checked={done}
						onchange={() => checklist.toggle(q.id)}
						class="mt-0.5 h-4 w-4 shrink-0 rounded accent-emerald-600"
					/>
					<div>
						<div class="font-semibold {done ? 'line-through opacity-60' : 'text-stone-900 dark:text-slate-100'}">{q.title}</div>
						<p class="mt-0.5 text-[11px] leading-relaxed text-stone-600 dark:text-slate-400">{q.detail}</p>
					</div>
				</label>
			{/each}
		</div>
	</section>
</div>
