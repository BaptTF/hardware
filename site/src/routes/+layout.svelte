<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { Blinds, ChevronDown, Cpu, Droplets, LayoutGrid, Moon, Sun, Wrench } from '@lucide/svelte';
	import { checklist } from '$lib/stores/checklist.svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import { language, t } from '$lib/stores/language.svelte';
	import './layout.css';

	let { children } = $props();
	let projectsOpen = $state(false);
	let menu: HTMLDivElement;
	let trigger: HTMLButtonElement;
	const guide = $derived(page.url.pathname !== '/projets/');
	const projects = $derived([
		{ href: '/projets/', label: t('Tous les projets', 'All projects'), icon: LayoutGrid },
		{ href: '/projets/multicapteur-esp32/', label: t('Multicapteur ESP32', 'ESP32 multisensor'), icon: Cpu },
		{ href: '/projets/niveau-bassin/', label: t('Niveau du bassin', 'Pond level'), icon: Droplets },
		{ href: '/projets/volets-somfy/', label: t('Volets Somfy RTS', 'Somfy RTS shutters'), icon: Blinds }
	]);

	onMount(() => {
		language.init();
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
				<span>Hardware Journey</span>
			</a>
			<nav aria-label={t('Navigation principale', 'Main navigation')} class="flex items-center gap-4 sm:gap-7">
				<div class="relative" bind:this={menu}>
					<button class="nav-item" bind:this={trigger} type="button" aria-label={t('Projets', 'Projects')} aria-expanded={projectsOpen} onclick={() => projectsOpen = !projectsOpen}>
						<LayoutGrid size={18} /><span>{t('Projets', 'Projects')}</span>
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
				<a href="/outillage/" class="nav-item" aria-label={t('Outillage', 'Tools')} title={t('Outillage', 'Tools')}>
					<Wrench size={18} /><span>{t('Outillage', 'Tools')}</span>
				</a>
				<div class="preferences">
					<div class="language" role="group" aria-label={t('Langue du site', 'Site language')}>
						{#each ['fr', 'en'] as const as code}
							<button type="button" lang={code} aria-pressed={language.current === code}
								aria-label={code === 'fr' ? 'Français' : 'English'} onclick={() => language.set(code)}>{code.toUpperCase()}</button>
						{/each}
					</div>
					<button type="button" class="nav-item justify-center" aria-label={theme.isDark ? t('Passer au thème clair', 'Switch to light mode') : t('Passer au thème sombre', 'Switch to dark mode')} onclick={() => theme.set(theme.isDark ? 'light' : 'dark')}>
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
			<a class="font-bold hover:underline" href="/projets/">Hardware Journey · {t('Tous les projets', 'All projects')}</a>
			<span>{t('Progression enregistrée dans ce navigateur', 'Progress saved in this browser')}</span>
			<button type="button" onclick={() => theme.set('auto')} disabled={theme.pref === 'auto'} class="enabled:hover:underline">
				{theme.pref === 'auto' ? t('Thème automatique', 'System theme') : t('Suivre le thème du système', 'Use system theme')}
			</button>
		</div>
	</footer>
</div>

<style>
	.brand { font-weight: 800; font-size: 21px; letter-spacing: -.055em; }
	.nav-item { display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 650; min-height: 38px; }
	.nav-item:hover, .nav-item[aria-expanded=true] { color: var(--accent-text); }
	.preferences { display: flex; align-items: center; gap: 16px; padding-left: 22px; border-left: 1px solid var(--line); }
	.language { display: flex; background: var(--subtle); padding: 3px; border: 1px solid var(--line); border-radius: 10px; }
	.language button { font: 650 12px var(--font-mono); color: var(--muted); width: 34px; height: 28px; border-radius: 6px; }
	.language button:hover { color: var(--ink); }
	.language button[aria-pressed=true] { color: var(--accent-text); background: var(--surface); box-shadow: 0 1px 3px #0002; }
	.menu { position: absolute; top: 47px; right: 0; min-width: 234px; padding: 7px; box-shadow: 0 12px 40px #0002; }
	.secondary { width: var(--width); margin: 0 auto; padding-block: 36px; }
	@media (width < 740px) {
		.brand { font-size: 17px; gap: 6px; }
		.brand img { width: 27px; }
		.preferences { gap: 10px; padding-left: 0; border: none; }
		header nav { gap: 12px; }
		.nav-item span { display: none; }
		.nav-item { gap: 4px; }
		.menu { right: -130px; }
		header .wrap { height: 58px; }
	}
	@media (width < 390px) {
		.brand span { width: 72px; line-height: 1; font-size: 14px; }
		.language button { width: 29px; }
		header nav { gap: 8px; }
		.menu { right: -122px; }
	}
	@media print {
		header, footer { display: none; }
	}
</style>
