<script lang="ts">
	import { ArrowRight, type Icon as Symbol } from '@lucide/svelte';
	let { nodes, caption }: { nodes: { icon: typeof Symbol; label: string; value: string }[]; caption: string } = $props();
</script>

<figure class="dotted">
	<div class="flow">
		{#each nodes as node, i}
			{#if i}<ArrowRight class="arrow" size={20} />{/if}
			<div>
				<node.icon size={37} />
				<strong>{node.label}</strong>
				<span>{node.value}</span>
			</div>
		{/each}
	</div>
	<figcaption>{caption}</figcaption>
</figure>

<style>
	figure { margin-top: 22px; border-radius: 12px; border: 1px solid var(--line); text-align: center; padding: 25px 14px; font-size: 14px; }
	.flow { display: flex; justify-content: space-evenly; align-items: center; gap: 6px; }
	.flow div { display: grid; justify-items: center; gap: 2px; width: 27%; }
	.flow :global(svg) { color: var(--accent-text); }
	strong { margin-top: 9px; color: var(--ink); }
	span { font-size: 13px; }
	figcaption { margin-top: 19px; color: var(--body); font-weight: 600; }
	@media (width < 550px) {
		.flow { flex-direction: column; }
		.flow div { width: 100%; }
		.flow :global(.arrow) { transform: rotate(90deg); }
	}
</style>
