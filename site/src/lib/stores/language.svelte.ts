import type { Language, Translate } from '../i18n';

class LanguageStore {
	current = $state<Language>('fr');

	init() {
		// Hydrate the French prerender first. app.html chose the initial language.
		const root = document.documentElement;
		this.current = root.hasAttribute('data-language-pending') ? 'en' : 'fr';
		root.lang = this.current;
		root.removeAttribute('data-language-pending');
	}

	set(language: Language) {
		this.current = language;
		document.documentElement.lang = language;
		try {
			localStorage.setItem('hardware-language', language);
		} catch {
			// Storage may be disabled; keep the choice for this visit.
		}
	}
}

export const language = new LanguageStore();
export const t: Translate = (fr, en) => language.current === 'en' ? en : fr;
export const decimal = (n: number, digits: number) => n.toFixed(digits).replace('.', t(',', '.'));
export const cad = (n: number) => t(`${decimal(n, 2)} $ CA`, `CA$${decimal(n, 2)}`);
export const eur = (n: number) => t(`${decimal(n, 2)} \u20ac`, `\u20ac${decimal(n, 2)}`);
