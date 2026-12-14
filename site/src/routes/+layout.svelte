<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { Blinds, ChevronDown, Cpu, Droplets, LayoutGrid, Moon, Sun, Wrench } from '@lucide/svelte';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import './layout.css';

	let { children } = $props();
	let projectsOpen = $state(false);
	let menu: HTMLDivElement;
	let trigger: HTMLButtonElement;
	const guide = $derived(page.url.pathname !== '/projets/');
	const projects = [
		{ href: '/projets/', label: 'Tous les projets', icon: LayoutGrid },
		{ href: '/projets/multicapteur-esp32/', label: 'Multicapteur ESP32', icon: Cpu },
		{ href: '/projets/niveau-bassin/', label: 'Niveau du bassin', icon: Droplets },
		{ href: '/projets/volets-somfy/', label: 'Volets Somfy RTS', icon: Blinds }
	];

	onMount(() => {
		theme.init();
		checklist.init();
	});

	afterNavigate(() => projectsOpen = false);

	function dismiss(event: Event) {
		if (!menu.contains(event.target as Node)) projectsOpen = false;
	}
</script>

<svelte:window onpointerdown={dismiss} onfocusin={dismiss} onkeydown={(event) => {
	if (projectsOpen && event.key === 'Escape') {
		projectsOpen = false;
		trigger.focus();
	}
}} />

<div class="flex min-h-dvh flex-col">
	<header class="relative z-30 border-b border-[var(--line)] bg-[var(--surface)]">
		<div class="wrap flex h-[68px] items-center justify-between gap-2">
			<a href="/" class="brand flex items-center gap-2.5">
				<img src="/favicon.svg" width="34" height="34" alt="" />
				Hardware Journey
			</a>
			<nav aria-label="Navigation principale" class="flex items-center gap-4 sm:gap-8">
				<div class="relative" bind:this={menu}>
					<button class="nav-item" bind:this={trigger} type="button" aria-label="Projets" aria-expanded={projectsOpen} onclick={() => projectsOpen = !projectsOpen}>
						<LayoutGrid size={18} /><span>Projets</span>
						<ChevronDown size={15} class={projectsOpen ? 'rotate-180' : ''} />
					</button>
					{#if projectsOpen}
						<div class="menu panel">
							{#each projects as project}
								<a href={project.href} class="nav-item rounded-lg px-3 hover:bg-[var(--subtle)]" onclick={() => projectsOpen = false}>
									<project.icon size={18} />{project.label}
								</a>
							{/each}
						</div>
					{/if}
				</div>
				<a href="/outillage/" class="nav-item" aria-label="Outillage" title="Outillage">
					<Wrench size={18} /><span>Outillage</span>
				</a>
				<div class="border-l border-[var(--line)] pl-4 sm:pl-7">
					<button type="button" class="nav-item justify-center" aria-label={theme.isDark ? 'Passer au thème clair' : 'Passer au thème sombre'} onclick={() => theme.set(theme.isDark ? 'light' : 'dark')}>
						{#if theme.isDark}<Sun size={20} />{:else}<Moon size={20} />{/if}
					</button>
				</div>
			</nav>
		</div>
	</header>
	<main class="flex-1" class:secondary={!guide}>
		{@render children()}
	</main>
	<footer class="border-t border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--muted)]">
		<div class="wrap flex flex-wrap items-center justify-between gap-3 py-6">
			<a class="font-bold hover:underline" href="/projets/">Hardware Journey · Tous les projets</a>
			<span>Progression enregistrée dans ce navigateur</span>
			<button type="button" onclick={() => theme.set('auto')} disabled={theme.pref === 'auto'} class="enabled:hover:underline">
				{theme.pref === 'auto' ? 'Thème automatique' : 'Suivre le thème du système'}
			</button>
		</div>
	</footer>
</div>

<style>
	.brand { font-weight: 800; font-size: 21px; letter-spacing: -.055em; }
	.nav-item { display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 650; min-height: 38px; }
	.nav-item:hover, .nav-item[aria-expanded=true] { color: var(--accent-text); }
	.menu { position: absolute; top: 47px; right: 0; min-width: 234px; padding: 7px; box-shadow: 0 12px 40px #0002; }
	.secondary { width: var(--width); margin: 0 auto; padding-block: 36px; }
	@media (width < 640px) {
		.brand { font-size: 17px; gap: 6px; }
		.brand img { width: 27px; }
		.nav-item span { display: none; }
		.nav-item { gap: 4px; }
		.menu { right: -76px; }
		header .wrap { height: 58px; }
	}
	@media print {
		header, footer { display: none; }
	}
</style>
