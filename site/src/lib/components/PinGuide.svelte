<script lang="ts">
	import { connections, parts } from '$lib/data/guide';

	let { module }: { module: string } = $props();
	const part = $derived(parts.find(item => item.id === module)!);
	const wires = $derived(connections(module));
	const colors: Record<string, string> = {
		'3V3': '#e13d39', '5V': '#eb7805', GND: '#55565b', GPIO21: '#008cb6', GPIO22: '#14925b',
		GPIO25: '#7d4fc0', GPIO32: '#008cb6', GPIO33: '#14925b', GPIO16: '#008cb6',
		GPIO17: '#14925b', GPIO14: '#008cb6', GPIO27: '#14925b'
	};
</script>

<figure>
	<div class="diagram dotted">
		<img src={part.image} width="760" height="760" alt="" />
		<div class="wires">
			<div class="heads"><span>{part.name}</span><span>ESP32</span></div>
			{#each wires as wire}
				{@const color = colors[wire.target.split(' ')[0]]}
				<div class="wire" style:--wire={color} class:free={!color}>
					<span>{wire.name}</span>
					<i aria-hidden="true"></i>
					<span>{wire.target}</span>
				</div>
			{/each}
		</div>
		<img src={parts[0].image} width="760" height="760" alt="" />
	</div>
	<figcaption>Une ligne par broche. Suis les libellés imprimés sur ton module, pas leur position sur l’illustration.</figcaption>
</figure>

<style>
	figure { margin-top: 22px; }
	.diagram { display: grid; align-items: center; grid-template-columns: 20% 1fr 22%; gap: 1.5%; border: 1px solid var(--line); border-radius: 13px; padding: 22px 3%; }
	.heads, .wire { display: flex; align-items: center; justify-content: space-between; font: 650 13px var(--font-mono); color: var(--ink); }
	.heads { color: var(--muted); letter-spacing: .05em; padding: 0 5px 4px; }
	.wire { min-height: 39px; }
	.wire span { background: var(--surface); padding: 5px 7px; border: 1px solid var(--line); border-radius: 6px; }
	.wire i { flex: 1; min-width: 16px; height: 3px; background: var(--wire); display: flex; justify-content: space-between; align-items: center; }
	.wire i::before, .wire i::after { content: ''; height: 9px; width: 9px; background: var(--wire); border-radius: 50%; margin-inline: -4px; }
	.free i { height: 0; border-bottom: 1px dashed var(--muted); }
	.free span { color: var(--muted); }
	figcaption { margin-top: 8px; font-size: 13px; color: var(--muted); line-height: 1.6; }
	@media (width < 740px), (900px <= width < 1080px) {
		.diagram { grid-template-columns: 1fr 1fr; padding: 14px; column-gap: 0; row-gap: 5px; }
		.wires { grid-area: 2/1/3/-1; }
		img { width: 86px; }
		img:last-child { justify-self: end; }
		.heads, .wire { font-size: 12px; }
	}
</style>
