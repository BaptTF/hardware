<script lang="ts">
	import { ArrowRight, Backpack, CalendarCheck, Clock3, Cpu, ExternalLink, Fan, Gauge, Glasses, MapPin, Power, Search, ShoppingBasket, Store, Wrench } from '@lucide/svelte';
	import Guide from '$lib/components/Guide.svelte';
	import StepVisual from '$lib/components/StepVisual.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import { TOOLING_ITEMS } from '$lib/data/projects';
	import { workshop, labs, shops } from '$lib/data/workshop';
	import { checklist } from '$lib/stores/checklist.svelte';

	const sections = [
		{ id: 'achats', label: 'Comparatif', icon: ShoppingBasket },
		{ id: 'ateliers', label: 'Fab Labs', icon: MapPin },
		{ id: 'magasins', label: 'Magasins', icon: Store }
	];
	let iron = $state<'iron60' | 'pinecil'>('iron60');
	let options = $state(false);
	let taxes = $state(true);
	const items = $derived(TOOLING_ITEMS.filter(item => item.category === iron || item.category === 'essential' || (item.category === 'option' && options)));
	const ids = $derived(items.map(item => item.id));
	const cad = (n: number) => `${n.toFixed(2).replace('.', ',')} $ CA`;
	const vendors = [
		{ key: 'ali', name: 'AliExpress' }, { key: 'amz', name: 'Amazon.ca' }
	] as const;
	function total(vendor: 'ali' | 'amz', remaining = false) {
		const sum = items.reduce((sum, item) => remaining && checklist.isChecked(item.id) ? sum : sum + item[`${vendor}Price`] + (vendor === 'amz' ? item.amzShipping ?? 0 : 0), 0);
		return cad(vendor === 'amz' && taxes ? sum * 1.14975 : sum);
	}
</script>

<svelte:head><title>Outillage et soudure — Hardware Journey</title></svelte:head>

<Guide steps={workshop} {sections} title="Atelier de" accent="soudure" eyebrow="Guide d’outillage"
	description="Prépare ton matériel, soude les barrettes de tes capteurs et vérifie chaque connexion au multimètre."
	facts={[{ icon: Clock3, label: '≈ 1 h 15' }, { icon: MapPin, label: 'Montréal' }]}
	image="/outillage.webp" alt="Fer à souder, bobine d’étain, multimètre et pince coupante"
	completion="Atelier terminé ! Tu peux poursuivre avec la préparation d’ESPHome.">
	{#snippet visual(step)}
		{#if step.number === 1}
			<FlowDiagram nodes={[
				{ icon: CalendarCheck, label: 'Réserver', value: 'Poste de soudure' },
				{ icon: Backpack, label: 'Apporter', value: 'Modules et barrettes' },
				{ icon: Wrench, label: 'Sur place', value: 'Fer, étain, multimètre' }
			]} caption="Pas besoin d’acheter un fer pour ce premier montage." />
			<div class="mt-4 flex flex-wrap gap-4 text-sm">
				<a class="text-link inline-flex items-center gap-2" href={labs[0][3]} target="_blank" rel="noreferrer">Consulter la FAQ du Square <ExternalLink size={14} /></a>
				<a class="text-link" href="#ateliers">Tous les Fab Labs</a>
			</div>
		{:else if step.number === 2}
			<FlowDiagram nodes={[
				{ icon: Glasses, label: 'Lunettes', value: 'Protection des yeux' },
				{ icon: Fan, label: 'Extraction', value: 'Près du joint' },
				{ icon: Wrench, label: 'Support', value: 'Fer au repos' }
			]} caption="Mets en place les protections avant de chauffer le fer." />
		{:else if step.number === 3}
			<figure class="dotted mt-5 rounded-xl border border-[var(--line)] p-3">
				<svg class="mx-auto w-full max-w-lg" viewBox="0 0 430 185" role="img" aria-label="Barrette en coupe : pointes courtes vers le circuit, pointes longues dans la plaque">
					<rect x="14" y="109" width="206" height="64" rx="7" fill="#eee" stroke="#bcbcbc"/>
					<rect x="14" y="51" width="206" height="14" rx="2" fill="#1c8664" />
					{#each [40,78,116,154,192] as x}
						<rect x={x-6} y="21" width="12" height="132" fill="#f2bb45" stroke="#986828" />
						<rect x={x-16} y="65" width="32" height="36" rx="4" fill="#262831" />
					{/each}
					{#each ['Pointes courtes', 'Circuit imprimé', 'Barrette isolante', 'Pointes longues', 'Plaque d’essai'] as label,i}
						{@const y = [32,58,83,132,165][i]}
						<path d="M200 {y}H255" stroke="var(--muted)" stroke-width="1.4" />
						<text x="263" y={y+5} fill="var(--ink)" font-weight="700" font-size="16">{label}</text>
					{/each}
				</svg>
			</figure>
		{:else if step.number === 4}
			<StepVisual number={2} />
		{:else if step.number === 5}
			<FlowDiagram nodes={[
				{ icon: Gauge, label: 'COM et V/Ω', value: 'Mode continuité' },
				{ icon: Cpu, label: 'Même broche', value: 'Bip attendu' },
				{ icon: Search, label: 'VCC et GND', value: 'Pas de bip continu' }
			]} caption="Un bip continu entre l’alimentation et la masse demande une vérification avant la mise sous tension." />
		{:else}
			<FlowDiagram nodes={[
				{ icon: Power, label: 'Éteindre', value: 'Fer sur son support' },
				{ icon: Backpack, label: 'Ranger', value: 'Modules identifiés' },
				{ icon: Cpu, label: 'Poursuivre', value: 'Carte seule en USB' }
			]} caption="Vérifie une dernière fois les soudures avant de quitter l’atelier." />
			<a class="button primary mt-4" href="/projets/multicapteur-esp32/#etape-3">Préparer ESPHome <ArrowRight size={17} /></a>
		{/if}
	{/snippet}
	{#snippet children(section)}
		<section class="reference panel sheet">
			{#if section === 'achats'}
				<!-- Interactive selector & totals -->
				<h2 class="title">Comparer les kits de soudure</h2>
				<p class="lead">Pour un atelier à la maison, choisis ton fer puis coche les outils déjà disponibles. Le budget restant se met à jour pour chaque fournisseur.</p>
				<div class="options">
					<button class="button" type="button" aria-pressed={iron === 'iron60'} onclick={() => iron = 'iron60'}>Kit essentiel · 60 W</button>
					<button class="button" type="button" aria-pressed={iron === 'pinecil'} onclick={() => iron = 'pinecil'}>Pinecil V2 · USB-C 65 W</button>
				</div>
				<div class="flex flex-wrap gap-x-7 gap-y-3">
					<label><input type="checkbox" bind:checked={options} />Inclure les accessoires</label>
					<label><input type="checkbox" bind:checked={taxes} />Taxes Québec sur Amazon.ca (+14,975 %)</label>
				</div>
				<div class="grid gap-x-4 sm:grid-cols-2" aria-live="polite">
					{#each vendors as vendor}
						<div class="summary">
							<h3>{vendor.name}</h3>
							<p class="meta">Kit : {total(vendor.key)} {vendor.key === 'amz' && taxes ? 'TTC estimé' : 'hors taxes'}</p>
							<p class="mt-2">Reste à acheter : <span class="price">{total(vendor.key, true)}</span></p>
						</div>
					{/each}
				</div>
				<p class="meta">Prix indicatifs du comparatif en dollars canadiens, hors offre de bienvenue. Les prix par article sont avant taxes. Le port du Pinecil sur Amazon est inclus dans les totaux. Compare à taxes égales en décochant l’option.</p>
				<!-- Checklist comparison table -->
				<div class="my-6 flex flex-wrap items-center justify-between gap-2">
					<h3>{checklist.countChecked(ids)} / {items.length} outils disponibles</h3>
					{#if checklist.countChecked(ids)}<button type="button" class="text-link" onclick={() => checklist.resetKeys(ids)}>Tout décocher</button>{/if}
				</div>
				{#each items as item (item.id)}
					<div class="row grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
						<div>
							<label><input type="checkbox" checked={checklist.isChecked(item.id)} onchange={() => checklist.toggle(item.id)} /><strong>{item.name}</strong></label>
							{#if item.notes}<p class="meta mt-2">{item.notes}</p>{/if}
						</div>
						{#each vendors as vendor}
							<div>
								<div class="flex flex-wrap items-center gap-x-3"><span class="meta">{vendor.name}</span><span class="price">{cad(item[`${vendor.key}Price`])}</span></div>
								<a class="text-link text-sm" href={item[`${vendor.key}Url`]} target="_blank" rel="noreferrer">{item[`${vendor.key}Name`]} ↗</a>
								{#if item.amzShipping && vendor.key === 'amz'}
									<p class="meta">+ {cad(item.amzShipping)} de port</p>
									<a class="text-link text-sm" href="https://www.amazon.ca/dp/B0GDCPBYHF" target="_blank" rel="noreferrer">Chargeur UGREEN ↗</a>
								{/if}
							</div>
						{/each}
					</div>
				{/each}
			{:else}
				{@const isLab = section === 'ateliers'}
				<h2 class="title">{isLab ? 'Fab Labs à Montréal' : 'Magasins ouverts le week-end'}</h2>
				<p class="lead mb-6">{isLab ? 'Le Square est le premier choix pour souder les barrettes. Vérifie les conditions d’accès et les horaires auprès du lieu choisi.' : 'Pour les fils et les plaques d’essai, vérifie le stock en succursale avant de te déplacer. Horaires indicatifs.'}</p>
				{#each isLab ? labs : shops as [name, address, info, url]}
					<div class="row grid gap-3 sm:grid-cols-2">
						<div><a class="text-link" target="_blank" rel="noreferrer" href={url}>{name} ↗</a><p class="meta">{address}</p></div>
						<p>{info}</p>
					</div>
				{/each}
				{#if !isLab}
					<div class="summary"><strong>Repères de prix hors taxes</strong><p>Addison : plaque 830 points à 16,99 $, fils Dupont M–F ou F–F à 6,99 $ les 40. Maddison : plaque 730 points à 9,99 $. La carte WROVER du catalogue Addison n’est pas la DevKitC 32D du guide.</p></div>
				{/if}
				<a class="button" href="#etape-1">Préparer la visite <ArrowRight size={16} /></a>
			{/if}
		</section>
	{/snippet}
</Guide>
