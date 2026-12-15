export type Language = 'fr' | 'en';
export type Translate = (fr: string, en: string) => string;

// Keep hardware, URLs and checklist IDs in one place. Only prose varies.
export function bilingual<T>(content: (t: Translate, language: Language) => T): Record<Language, T> {
	return { fr: content(fr => fr, 'fr'), en: content((_, en) => en, 'en') };
}
