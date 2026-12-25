import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { englishYaml } from './src/lib/data/firmware';
import {
	BASSIN_BOM, BASSIN_TUTORIAL, BASSIN_TUTORIAL_B, BASSIN_TUTORIAL_C, BASSIN_TUTORIAL_R, MULTICAPTEUR_BOM, MULTICAPTEUR_PINS,
	MULTICAPTEUR_TUTORIAL, PROJECTS, TOOLING_ITEMS
} from './src/lib/data/projects';
import { workshop } from './src/lib/data/workshop';
import { MATERIEL, VOLETS } from './src/lib/somfy/installation';
import { SCHEMAS, decrire } from './src/lib/somfy/montage';
import { ETAPES } from './src/lib/somfy/tutoriel';

describe('French and English guides', () => {
	test('the same steps, checks, commands and shopping lists use the same keys', () => {
		for (const data of [MULTICAPTEUR_BOM, BASSIN_BOM, TOOLING_ITEMS, MATERIEL]) {
			expect(data.en.map(item => item.id)).toEqual(data.fr.map(item => item.id));
		}
		for (const data of [MULTICAPTEUR_TUTORIAL, BASSIN_TUTORIAL, BASSIN_TUTORIAL_B, BASSIN_TUTORIAL_R, BASSIN_TUTORIAL_C, workshop, ETAPES]) {
			expect(data.en.length).toBe(data.fr.length);
			for (const [i, step] of data.fr.entries()) {
				const translated = data.en[i];
				expect(translated).toMatchObject({ id: step.id, number: step.number });
				expect(translated.module).toBe(step.module);
				expect(translated.title).not.toBe(step.title);
				expect(translated.summary).not.toBe(step.summary);
				for (const field of ['check', 'details', 'needs', 'troubleshooting'] as const) {
					expect(translated[field]?.length).toBe(step[field]?.length);
				}
				expect(Boolean(translated.warning)).toBe(Boolean(step.warning));
				const commands = (text = '') => text.replace(/#.*|friendly_room: .*/g, '');
				expect(commands(translated.command)).toBe(commands(step.command));
			}
		}
		expect(PROJECTS.en.map(p => p.href)).toEqual(PROJECTS.fr.map(p => p.href));
		expect(VOLETS.en.map(v => v.entite)).toEqual(VOLETS.fr.map(v => v.entite));
	});

	test('wire identity, physical pins and signals are language-independent', () => {
		for (const id of ['flash', 'radio', 'service'] as const) {
			const { fils, titre } = SCHEMAS.fr[id];
			expect(SCHEMAS.en[id].fils).toBe(fils);
			expect(SCHEMAS.en[id].titre).not.toBe(titre);
			for (const wire of fils) {
				expect(decrire(wire.de, 'en')).not.toBe(decrire(wire.de, 'fr'));
			}
		}
		for (const [i, pin] of MULTICAPTEUR_PINS.fr.entries()) {
			const translated = MULTICAPTEUR_PINS.en[i];
			expect(translated.modulePin).toBe(pin.modulePin);
			expect(translated.moduleId).toBe(pin.moduleId);
			if (pin.espPin !== 'Non connectés') expect(translated.espPin).toBe(pin.espPin);
		}
	});

	test('translated bills of materials retain row counts and quantities', () => {
		for (const path of ['pcb/MC-A', 'bassin/NB-A', 'bassin/NB-B']) {
			const quantities = (suffix: string) => readFileSync(`${import.meta.dir}/static/${path}${suffix}.csv`, 'utf8')
				.trim().split('\n').slice(1).map(line => {
					const row = line.split(';');
					expect(row.length).toBe(4);
					return row[1].replace('lot', 'set');
				});
			expect(quantities('.en')).toEqual(quantities(''));
		}
	});

	test('English YAML keeps the firmware structure, keys and electrical settings intact', () => {
		for (const file of ['multicapteur-esp32/firmware/multicapteur.yaml', 'multicapteur-esp32/firmware/pms5003.yaml',
			'niveau-bassin/firmware/maison.yaml', 'niveau-bassin/firmware/alerte.yaml']) {
			const fr = readFileSync(`${import.meta.dir}/../projects/${file}`, 'utf8');
			const en = englishYaml(fr);
			const settings = (s: string) => s.replace(/#.*$/gm, '')
				.replace(/^([ \t]*(?:friendly_room|(?:friendly_)?name): ).+$/gm, '$1')
				.replace(/^.*(?:profiles\[\]|states\[\]|id\(diagnostic\)|ESP_LOGW).*$/gm, line => line.replace(/"[^"]*"/g, '""'));
			expect(settings(en)).toBe(settings(fr));
			expect(en).not.toBe(fr);
			expect(en).not.toMatch(/[àâçéèêîû]/i);
		}
	});
});
