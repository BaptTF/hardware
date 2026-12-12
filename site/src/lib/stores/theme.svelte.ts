export type ThemePref = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'hardware-theme';

class ThemeStore {
	pref = $state<ThemePref>('auto');
	isDark = $state(false);
	private initialized = false;

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved === 'light' || saved === 'dark' || saved === 'auto') this.pref = saved;
		} catch {}
		this.apply();
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		mq.addEventListener('change', () => {
			if (this.pref === 'auto') this.apply();
		});
	}

	set(pref: ThemePref) {
		this.pref = pref;
		try {
			localStorage.setItem(STORAGE_KEY, this.pref);
		} catch {}
		this.apply();
	}

	private apply() {
		if (typeof window === 'undefined') return;
		const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
		this.isDark = this.pref === 'dark' || (this.pref === 'auto' && systemDark);
		document.documentElement.classList.toggle('dark', this.isDark);
	}
}

export const theme = new ThemeStore();
