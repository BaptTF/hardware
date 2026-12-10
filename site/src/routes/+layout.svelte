<script lang="ts">
	import { page } from '$app/state';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import { onMount } from 'svelte';
	import './layout.css';

	let { children } = $props();

	onMount(() => {
		theme.init();
		checklist.init();
	});

	const themeLabel = $derived(
		theme.pref === 'auto' ? 'Auto' : theme.pref === 'dark' ? 'Sombre' : 'Clair'
	);

	const nav = [
		{ href: '/', label: 'Projets', short: 'Projets' },
		{ href: '/projets/multicapteur-esp32', label: 'Multicapteur ESP32', short: 'ESP32' },
		{ href: '/projets/niveau-bassin', label: 'Niveau Bassin', short: 'Bassin' },
		{ href: '/outillage', label: 'Outillage', short: 'Outils' }
	];
</script>

<div class="flex min-h-dvh flex-col bg-stone-100 text-stone-900 dark:bg-slate-950 dark:text-slate-100">
	<header class="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
			<div class="flex min-w-0 items-center gap-4">
				<a href="/" class="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-stone-900 dark:text-white">
					<span class="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-sky-400 dark:bg-sky-500/20">
						<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="7" y="7" width="10" height="10" rx="1.5" />
							<path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" stroke-linecap="round" />
						</svg>
					</span>
					<span>hardware.bapttf.com</span>
				</a>

				<nav class="hidden items-center gap-1 text-xs sm:flex">
					{#each nav as item (item.href)}
						{@const active =
							item.href === '/'
								? page.url.pathname === '/'
								: page.url.pathname.startsWith(item.href)}
						<a
							href={item.href}
							class="shrink-0 rounded-lg px-3 py-1.5 font-medium transition {active
								? 'bg-stone-900 text-white dark:bg-sky-500/20 dark:text-sky-300'
								: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'}"
						>
							{item.label}
						</a>
					{/each}
				</nav>
			</div>

			<div class="flex shrink-0 items-center gap-2 text-xs">
				<button
					type="button"
					onclick={() => theme.cycle()}
					class="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
					title="Changer le thème (Auto suit le système)"
				>
					<span class="hidden sm:inline">Thème : </span>{themeLabel}
				</button>
			</div>
		</div>

		<nav class="grid grid-cols-4 gap-1 border-t border-stone-100 px-2 py-1.5 text-center text-xs sm:hidden dark:border-slate-800/80">
			{#each nav as item (item.href)}
				{@const active =
					item.href === '/'
						? page.url.pathname === '/'
						: page.url.pathname.startsWith(item.href)}
				<a
					href={item.href}
					class="rounded-lg py-1 font-medium transition {active
						? 'bg-stone-900 text-white dark:bg-sky-500/20 dark:text-sky-300'
						: 'text-stone-600 hover:bg-stone-100 dark:text-slate-400 dark:hover:bg-slate-800'}"
				>
					{item.short}
				</a>
			{/each}
		</nav>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
		{@render children()}
	</main>

	<footer class="border-t border-stone-200 bg-white/70 py-4 text-center text-xs text-stone-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
		<div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
			<span>Repo source : <code class="font-mono">BaptTF/hardware</code> (privé)</span>
			<span>Checklists sauvegardées localement dans ton navigateur</span>
		</div>
	</footer>
</div>
