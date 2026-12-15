<script lang="ts">
	import { cad, language, t } from '$lib/stores/language.svelte';
	import { ArrowRight, Backpack, CalendarCheck, Clock3, Cpu, ExternalLink, Fan, Gauge, Glasses, MapPin, Power, Search, ShoppingBasket, Store, Wrench } from '@lucide/svelte';
	import Guide from '$lib/components/Guide.svelte';
	import StepVisual from '$lib/components/StepVisual.svelte';
	import FlowDiagram from '$lib/components/FlowDiagram.svelte';
	import { TOOLING_ITEMS as TOOLING_ITEMSByLanguage } from '$lib/data/projects';
	import { workshop as workshopByLanguage, labs as labsByLanguage, shops as shopsByLanguage } from '$lib/data/workshop';
	import { checklist } from '$lib/stores/checklist.svelte';

	const TOOLING_ITEMS = $derived(TOOLING_ITEMSByLanguage[language.current]);
	const workshop = $derived(workshopByLanguage[language.current]);
	const labs = $derived(labsByLanguage[language.current]);
	const shops = $derived(shopsByLanguage[language.current]);

	const sections = $derived([
		{ id: 'achats', label: t('Comparatif', 'Compare kits'), icon: ShoppingBasket },
		{ id: 'ateliers', label: 'Fab Labs', icon: MapPin },
		{ id: 'magasins', label: t('Magasins', 'Stores'), icon: Store }
	]);
	let iron = $state<'iron60' | 'pinecil'>('iron60');
	let options = $state(false);
	let taxes = $state(true);
	const items = $derived(TOOLING_ITEMS.filter(item => item.category === iron || item.category === 'essential' || (item.category === 'option' && options)));
	const ids = $derived(items.map(item => item.id));
	const vendors = [
		{ key: 'ali', name: 'AliExpress' }, { key: 'amz', name: 'Amazon.ca' }
	] as const;
	function total(vendor: 'ali' | 'amz', remaining = false) {
		const sum = items.reduce((sum, item) => remaining && checklist.isChecked(item.id) ? sum : sum + item[`${vendor}Price`] + (vendor === 'amz' ? item.amzShipping ?? 0 : 0), 0);
		return cad(vendor === 'amz' && taxes ? sum * 1.14975 : sum);
	}
</script>

<svelte:head>
	<title>{t('Outillage et soudure — Hardware Journey', 'Tools and soldering — Hardware Journey')}</title>
	<meta name="description" content={t('Prépare ton atelier de soudure, compare les outils et trouve un Fab Lab à Montréal.', 'Set up a soldering bench, compare tools and find a Fab Lab in Montréal.')} />
</svelte:head>

<Guide steps={workshop} {sections} title={t('Atelier de', 'Soldering')} accent={t('soudure', 'workshop')} eyebrow={t('Guide d’outillage', 'Tools guide')}
	description={t('Prépare ton matériel, soude les barrettes de tes capteurs et vérifie chaque connexion au multimètre.', 'Gather your tools, solder the headers to your sensors and check every connection with a multimeter.')}
	facts={[{ icon: Clock3, label: t('≈ 1 h 15', '≈ 1 h 15 min') }, { icon: MapPin, label: 'Montréal' }]}
	image="/outillage.webp" alt={t('Fer à souder, bobine d’étain, multimètre et pince coupante', 'Soldering iron, spool of solder, multimeter and flush cutters')}
	completion={t('Atelier terminé ! Tu peux poursuivre avec la préparation d’ESPHome.', 'Workshop complete! You can now set up ESPHome.')}>
	{#snippet visual(step)}
		{#if step.number === 1}
			<FlowDiagram nodes={[
				{ icon: CalendarCheck, label: t('Réserver', 'Book'), value: t('Poste de soudure', 'Soldering station') },
				{ icon: Backpack, label: t('Apporter', 'Bring'), value: t('Modules et barrettes', 'Modules and headers') },
				{ icon: Wrench, label: t('Sur place', 'On site'), value: t('Fer, étain, multimètre', 'Iron, solder, meter') }
			]} caption={t('Pas besoin d’acheter un fer pour ce premier montage.', 'No need to buy an iron for this first build.')} />
			<div class="mt-4 flex flex-wrap gap-4 text-sm">
				<a class="text-link inline-flex items-center gap-2" href={labs[0][3]} target="_blank" rel="noreferrer">{t('Consulter la FAQ du Square', 'Read the Le Square FAQ')} <ExternalLink size={14} /></a>
				<a class="text-link" href="#ateliers">{t('Tous les Fab Labs', 'All Fab Labs')}</a>
			</div>
		{:else if step.number === 2}
			<FlowDiagram nodes={[
				{ icon: Glasses, label: t('Lunettes', 'Safety glasses'), value: t('Protection des yeux', 'Eye protection') },
				{ icon: Fan, label: t('Extraction', 'Fume extraction'), value: t('Près du joint', 'Near the joint') },
				{ icon: Wrench, label: t('Support', 'Stand'), value: t('Fer au repos', 'Rest the iron here') }
			]} caption={t('Mets en place les protections avant de chauffer le fer.', 'Set up safety equipment before heating the iron.')} />
		{:else if step.number === 3}
			<figure class="dotted mt-5 rounded-xl border border-[var(--line)] p-3">
				<svg class="mx-auto w-full max-w-lg" viewBox="0 0 430 185" role="img" aria-label={t('Barrette en coupe : pointes courtes vers le circuit, pointes longues dans la plaque', 'Header cross-section: short ends through the PCB, long ends in the breadboard')}>
					<rect x="14" y="109" width="206" height="64" rx="7" fill="#eee" stroke="#bcbcbc"/>
					<rect x="14" y="51" width="206" height="14" rx="2" fill="#1c8664" />
					{#each [40,78,116,154,192] as x}
						<rect x={x-6} y="21" width="12" height="132" fill="#f2bb45" stroke="#986828" />
						<rect x={x-16} y="65" width="32" height="36" rx="4" fill="#262831" />
					{/each}
					{#each [t('Pointes courtes', 'Short ends'), t('Circuit imprimé', 'PCB'), t('Barrette isolante', 'Insulating strip'), t('Pointes longues', 'Long ends'), t('Plaque d’essai', 'Breadboard')] as label,i}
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
				{ icon: Gauge, label: t('COM et V/Ω', 'COM and V/Ω'), value: t('Mode continuité', 'Continuity mode') },
				{ icon: Cpu, label: t('Même broche', 'Same pin'), value: t('Bip attendu', 'Expect a beep') },
				{ icon: Search, label: t('VCC et GND', 'VCC and GND'), value: t('Pas de bip continu', 'No continuous beep') }
			]} caption={t('Un bip continu entre l’alimentation et la masse demande une vérification avant la mise sous tension.', 'If the meter beeps continuously between the supply and ground, check the circuit before applying power.')} />
		{:else}
			<FlowDiagram nodes={[
				{ icon: Power, label: t('Éteindre', 'Switch off'), value: t('Fer sur son support', 'Iron in its stand') },
				{ icon: Backpack, label: t('Ranger', 'Pack up'), value: t('Modules identifiés', 'Labelled modules') },
				{ icon: Cpu, label: t('Poursuivre', 'Continue'), value: t('Carte seule en USB', 'Board only on USB') }
			]} caption={t('Vérifie une dernière fois les soudures avant de quitter l’atelier.', 'Check the solder joints one last time before leaving the workshop.')} />
			<a class="button primary mt-4" href="/projets/multicapteur-esp32/#etape-3">{t('Préparer ESPHome', 'Set up ESPHome')} <ArrowRight size={17} /></a>
		{/if}
	{/snippet}
	{#snippet children(section)}
		<section class="reference panel sheet">
			{#if section === 'achats'}
				<!-- Interactive selector & totals -->
				<h2 class="title">{t('Comparer les kits de soudure', 'Compare soldering kits')}</h2>
				<p class="lead">{t('Pour un atelier à la maison, choisis ton fer puis coche les outils déjà disponibles. Le budget restant se met à jour pour chaque fournisseur.', 'For a home workshop, choose your iron and tick the tools you already own. The remaining cost updates for each supplier.')}</p>
				<div class="options">
					<button class="button" type="button" aria-pressed={iron === 'iron60'} onclick={() => iron = 'iron60'}>{t('Kit essentiel · 60 W', 'Essentials · 60 W')}</button>
					<button class="button" type="button" aria-pressed={iron === 'pinecil'} onclick={() => iron = 'pinecil'}>Pinecil V2 · USB-C 65 W</button>
				</div>
				<div class="flex flex-wrap gap-x-7 gap-y-3">
					<label><input type="checkbox" bind:checked={options} />{t('Inclure les accessoires', 'Include accessories')}</label>
					<label><input type="checkbox" bind:checked={taxes} />{t('Taxes Québec sur Amazon.ca (+14,975 %)', 'Québec taxes on Amazon.ca (+14.975%)')}</label>
				</div>
				<div class="grid gap-x-4 sm:grid-cols-2" aria-live="polite">
					{#each vendors as vendor}
						<div class="summary">
							<h3>{vendor.name}</h3>
							<p class="meta">{t('Kit :', 'Kit:')} {total(vendor.key)} {vendor.key === 'amz' && taxes ? t('TTC estimé', 'estimated including tax') : t('hors taxes', 'before tax')}</p>
							<p class="mt-2">{t('Reste à acheter :', 'Still to buy:')} <span class="price">{total(vendor.key, true)}</span></p>
						</div>
					{/each}
				</div>
				<p class="meta">{t('Prix indicatifs du comparatif en dollars canadiens, hors offre de bienvenue. Les prix par article sont avant taxes. Le port du Pinecil sur Amazon est inclus dans les totaux. Compare à taxes égales en décochant l’option.', 'Indicative prices in Canadian dollars, excluding introductory offers. Individual prices are before tax. Amazon totals include Pinecil shipping. Untick the tax option to compare both suppliers before tax.')}</p>
				<!-- Checklist comparison table -->
				<div class="my-6 flex flex-wrap items-center justify-between gap-2">
					<h3>{checklist.countChecked(ids)} / {items.length} {t('outils disponibles', 'tools on hand')}</h3>
					{#if checklist.countChecked(ids)}<button type="button" class="text-link" onclick={() => checklist.resetKeys(ids)}>{t('Tout décocher', 'Clear all')}</button>{/if}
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
									<p class="meta">+ {cad(item.amzShipping)} {t('de port', 'shipping')}</p>
									<a class="text-link text-sm" href="https://www.amazon.ca/dp/B0GDCPBYHF" target="_blank" rel="noreferrer">{t('Chargeur UGREEN ↗', 'UGREEN charger ↗')}</a>
								{/if}
							</div>
						{/each}
					</div>
				{/each}
			{:else}
				{@const isLab = section === 'ateliers'}
				<h2 class="title">{isLab ? t('Fab Labs à Montréal', 'Fab Labs in Montréal') : t('Magasins ouverts le week-end', 'Stores open on weekends')}</h2>
				<p class="lead mb-6">{isLab ? t('Le Square est le premier choix pour souder les barrettes. Vérifie les conditions d’accès et les horaires auprès du lieu choisi.', 'Le Square is the first choice for soldering headers. Check admission requirements and hours with the venue before visiting.') : t('Pour les fils et les plaques d’essai, vérifie le stock en succursale avant de te déplacer. Horaires indicatifs.', 'Check local stock of wires and breadboards before travelling. Opening hours are indicative.')}</p>
				{#each isLab ? labs : shops as [name, address, info, url]}
					<div class="row grid gap-3 sm:grid-cols-2">
						<div><a class="text-link" target="_blank" rel="noreferrer" href={url}>{name} ↗</a><p class="meta">{address}</p></div>
						<p>{info}</p>
					</div>
				{/each}
				{#if !isLab}
					<div class="summary"><strong>{t('Repères de prix hors taxes', 'Sample prices before tax')}</strong><p>{t('Addison : plaque 830 points à 16,99 $, fils Dupont M–F ou F–F à 6,99 $ les 40. Maddison : plaque 730 points à 9,99 $. La carte WROVER du catalogue Addison n’est pas la DevKitC 32D du guide.', 'Addison: 830-point breadboard for CA$16.99, M–F or F–F Dupont jumpers for CA$6.99 per 40. Maddison: 730-point breadboard for CA$9.99. The WROVER board in Addison’s catalogue is not the DevKitC 32D used in this guide.')}</p></div>
				{/if}
				<a class="button" href="#etape-1">{t('Préparer la visite', 'Plan your visit')} <ArrowRight size={16} /></a>
			{/if}
		</section>
	{/snippet}
</Guide>
