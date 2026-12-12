<script lang="ts">
	import { Cable, ChartNoAxesColumnIncreasing, CircleHelp, CircuitBoard, Clock3, CodeXml, Package, X } from '@lucide/svelte';
	import { MULTICAPTEUR_TUTORIAL as steps } from '$lib/data/projects';
	import { finishes, parts, sensors, twoDigits, type Part } from '$lib/data/guide';
	import Guide from './Guide.svelte';
	import Reference from './Reference.svelte';

	const sections = [
		{ id: 'achats', label: 'Matériel', icon: Package },
		{ id: 'cablage', label: 'Câblage', icon: Cable, anchors: [
			...sensors.map(sensor => `cablage-${sensor.id}`), ...finishes.map(view => view.anchor)
		] },
		{ id: 'firmware', label: 'Firmware', icon: CodeXml },
		{ id: 'pcb', label: 'PCB', icon: CircuitBoard },
		{ id: 'depannage', label: 'Dépannage', icon: CircleHelp }
	];
	const callouts = [
		{ id: 'bme280', x: 80, y: 132, path: 'M80 132V88L56 64H12', left: '2%', top: '9%' },
		{ id: 'esp32', x: 235, y: 258, path: 'M235 258L170 323H91', left: '13%', top: '75%' },
		{ id: 'bh1750', x: 533, y: 109, path: 'M533 109L605 37H668', left: '90%', top: '3%' },
		{ id: 'scd41', x: 486, y: 267, path: 'M486 267L545 326H628', left: '84%', top: '76%' }
	];
	let selected = $state<Part>(parts[0]);
	let dialog: HTMLDialogElement;

	function showPart(part: Part) {
		selected = part;
		dialog.showModal();
	}
</script>

<svelte:head>
	<title>Multicapteur ESP32 — Hardware Journey</title>
	<meta name="description" content="Assemble ton multicapteur ESP32 pour Home Assistant. Tutoriel illustré en 16 étapes, matériel, câblage de chaque capteur et firmware ESPHome." />
</svelte:head>

<Guide {steps} {sections} {showPart} title="Multicapteur" accent="ESP32" eyebrow="Guide de montage"
	description="Assemble ton capteur d’ambiance connecté, de la première soudure à l’intégration dans Home Assistant."
	facts={[{ icon: Clock3, label: '≈ 3 h pour le prototype' }, { icon: ChartNoAxesColumnIncreasing, label: 'Intermédiaire' }]}
	image="/multicapteur.webp" alt="Vue illustrative de l’ESP32 et de ses trois capteurs I²C, sans indication de brochage"
	completion="Guide terminé ! Retrouve tes mesures dans la fiche de l’appareil sur Home Assistant.">
	{#snippet annotations()}
		{#each callouts as point}
			{@const part = parts.find(p => p.id === point.id)!}
			<button type="button" class="callout" style:left={point.left} style:top={point.top} onclick={() => showPart(part)} aria-label="Identifier {part.name}">{part.name}</button>
			<svg viewBox="0 0 670 392" aria-hidden="true">
				<path d={point.path} stroke="currentColor" fill="none" stroke-width="1.1" />
				<circle cx={point.x} cy={point.y} r="5.5" stroke="white" stroke-width="2" fill="var(--accent)" />
			</svg>
		{/each}
	{/snippet}
	{#snippet children(section)}
		<Reference {section} {showPart} />
	{/snippet}
</Guide>

<dialog bind:this={dialog} class="panel" aria-labelledby="part-name" closedby="any">
	<button type="button" class="square absolute top-4 right-4" aria-label="Fermer" onclick={() => dialog.close()}><X size={18} /></button>
	<div class="dotted p-5"><img class="mx-auto size-56 object-contain" src={selected.image} alt={selected.name} /></div>
	<div class="space-y-3 p-6">
		<p class="label-mono text-[var(--accent-text)]">{selected.role}</p>
		<h2 class="title" id="part-name">{selected.name}</h2>
		<p class="text-[15px] leading-relaxed text-[var(--body)]">{selected.identify}</p>
		<p class="text-sm text-[var(--muted)]">Illustration indicative. Suis les inscriptions de ta carte, pas l’ordre des broches sur l’image.</p>
		<a class="button primary" href="#etape-{selected.step}" onclick={() => dialog.close()}>Voir l’étape {twoDigits(selected.step)}</a>
	</div>
</dialog>

<style>
	dialog { margin: auto; width: min(440px, 92vw); padding: 0; color: var(--ink); }
	dialog::backdrop { background: #1010149c; backdrop-filter: blur(3px); }
</style>
