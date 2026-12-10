export type ThemePref = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'hardware-theme';

class ThemeStore {
	pref = $state<ThemePref>('auto');
	isDark = $state(false);
	private initialized = false;

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'light' || saved === 'dark' || saved === 'auto') {
			this.pref = saved;
		}
		this.apply();
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		mq.addEventListener('change', () => {
			if (this.pref === 'auto') this.apply();
		});
	}

	cycle() {
		this.pref = this.pref === 'auto' ? 'dark' : this.pref === 'dark' ? 'light' : 'auto';
		if (typeof window !== 'undefined') {
			localStorage.setItem(STORAGE_KEY, this.pref);
		}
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
