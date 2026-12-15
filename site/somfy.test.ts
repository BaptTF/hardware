import { describe, expect, test } from 'bun:test';
import { CatmullRomCurve3, Vector3 } from 'three';
import { COMMANDE, MATERIEL, VOLETS, budget } from './src/lib/somfy/installation';
import { CC1101, ENTREE_SEULE, FILS_FLASH, FILS_RADIO, FILS_SERVICE, REGLAGES_RADIO, WT32, USB_EN_HAUT, decrire, gpio, pinId, type Extremite, type Fil } from './src/lib/somfy/montage';
import { ETAPES } from './src/lib/somfy/tutoriel';
import { assembly, filId, pin, trajet, RAYON, SORTIE } from './src/lib/somfy/implantation';

const bout = (fils: Fil[], cote: Extremite['cote']) => fils.flatMap((f) => [f.de, f.a]).filter((e) => e.cote === cote);
const nom = (e: Extremite) => (e.cote === 'wt32' ? WT32[e.rangee][e.i].nom : '');

describe('montage du boîtier des volets', () => {
	test('les trois vues 3D suivent les connecteurs et les fils du schéma', () => {
		const scenes = [
			['flash', FILS_FLASH, ['wt32', 'adaptateur']],
			['radio', FILS_RADIO, ['wt32', 'cc1101']],
			['service', FILS_SERVICE, ['wt32', 'adaptateur', 'cc1101']]
		] as const;
		for (const [vue, fils, cartes] of scenes) {
			const noms = assembly(vue).groups;
			expect(new Set(noms).size).toBe(cartes.length + fils.length);
			for (const fil of fils) {
				expect(noms).toContain(filId(fil));
				expect(new Set(assembly(vue, fil).groups)).toEqual(new Set([...cartes, filId(fil)]));
				const chemin = trajet(fil);
				const { labels } = assembly(vue, fil);
				for (const [i, broche] of [fil.de, fil.a].entries()) {
					const [x, y, z] = pin(broche);
					const end = i ? chemin.slice(-2).reverse() : chemin;
					expect(end[0]).toEqual([x, y + SORTIE, z]);
					expect(end[1][0]).toBe(x);
					expect(end[1][2]).toBe(z);
					expect(end[1][1]).toBeGreaterThan(end[0][1]);
					expect(labels[i].slice(1)).toEqual([x, -z, y + SORTIE]);
				}
			}
		}
	});

	test('chaque broche du CC1101 a un fil, une seule fois', () => {
		expect(bout(FILS_RADIO, 'cc1101').map((e) => (e.cote === 'cc1101' ? e.n : 0)).sort()).toEqual(CC1101.map((b) => b.n));
	});

	test('une broche de la WT32 ne reçoit qu’un fil par schéma', () => {
		for (const fils of [FILS_FLASH, FILS_RADIO, FILS_SERVICE]) {
			const ks = bout(fils, 'wt32').map(pinId);
			expect(ks.filter((k, i) => ks.indexOf(k) !== i)).toEqual([]);
		}
	});

	test('positions numérotées, détrompeurs et couleurs du guide', () => {
		expect(USB_EN_HAUT).toEqual(['GND', 'RXD', 'TXD', '3V3', '5V']);
		expect(FILS_FLASH.map(f => [pinId(f.de), pinId(f.a), f.couleur])).toEqual([
			['ch340g-5V', 'wt32-haut-12', 'blanc'], ['ch340g-GND', 'wt32-haut-11', 'noir'],
			['ch340g-TXD', 'wt32-bas-2', 'vert'], ['ch340g-RXD', 'wt32-bas-1', 'bleu'],
			['wt32-bas-3', 'wt32-bas-4', 'marron']
		]);
		expect(FILS_RADIO.map(f => [pinId(f.a), f.couleur])).toEqual([
			['wt32-bas-13', 'noir'], ['wt32-haut-10', 'rouge'], ['wt32-bas-12', 'jaune'],
			['wt32-bas-9', 'orange'], ['wt32-bas-8', 'violet'], ['wt32-bas-7', 'bleu'],
			['wt32-bas-11', 'vert'], ['wt32-bas-10', 'gris']
		]);
		for (const [i, { de }] of FILS_RADIO.entries()) {
			expect(pin(de)).toEqual([i % 2 ? -15 : -11, 1, 30 - Math.floor(i / 2) * 4]);
		}
		const all = [...FILS_FLASH, ...FILS_RADIO];
		expect(new Set(all.map(filId)).size).toBe(all.length);
		expect(filId({ ...all[0], a: all[1].a })).not.toBe(filId(all[0]));
	});

	test('les gaines ne se croisent pas et survolent les cartes et les fiches', () => {
		for (const wires of [FILS_FLASH, FILS_SERVICE]) {
			const curves = wires.map(w => new CatmullRomCurve3(trajet(w).map(p => new Vector3(...p))).getSpacedPoints(320));
			for (const [i, points] of curves.entries()) {
				for (const p of points) {
					// Below this plane only the two straight exits may enter their own collars.
					if (p.y < 1 + SORTIE + RAYON) {
						const ends = [points[0], points.at(-1)!];
						expect(ends.some(q => Math.hypot(p.x - q.x, p.z - q.z) < .25)).toBe(true);
					}
				}
				for (const other of curves.slice(0, i)) {
					let min = Infinity;
					for (const p of points) for (const q of other) min = Math.min(min, p.distanceToSquared(q));
					expect(Math.sqrt(min)).toBeGreaterThan(2 * RAYON + .4);
				}
			}
		}
	});

	test('la radio en 3,3 V, à l’écart des broches de démarrage, du port série et du 5 V', () => {
		const vers = (n: number) => FILS_RADIO.find((f) => f.de.cote === 'cc1101' && f.de.n === n)!.a;
		expect(nom(vers(2))).toBe('3V3');
		expect(nom(vers(1))).toBe('GND');
		const interdits = ['5V', 'IO0', 'TX0', 'RX0', 'EN', 'LINK'];
		expect(bout(FILS_RADIO, 'wt32').map(nom).filter((n) => interdits.includes(n))).toEqual([]);
	});

	test('émission (GDO0) sur une broche qui sait sortir', () => {
		const tx = FILS_RADIO.find((f) => f.de.cote === 'cc1101' && f.de.n === 3)!.a;
		expect(ENTREE_SEULE).not.toContain(gpio(tx));
	});

	test('les réglages radio suivent le câblage', () => {
		for (const r of REGLAGES_RADIO.filter((r) => r.broche)) {
			const vers = FILS_RADIO.find((f) => f.de.cote === 'cc1101' && f.de.n === r.broche)!.a;
			expect({ champ: r.champ, valeur: r.valeur }).toEqual({ champ: r.champ, valeur: `GPIO ${gpio(vers)}` });
		}
	});

	test('flash : TX et RX croisés, IO0 à la masse, alimentation en 5 V seulement', () => {
		const vers = (b: string) => FILS_FLASH.find((f) => f.de.cote === 'adaptateur' && f.de.broche === b)?.a;
		expect(nom(vers('TXD')!)).toBe('RX0');
		expect(nom(vers('RXD')!)).toBe('TX0');
		expect(nom(vers('5V')!)).toBe('5V');
		expect(vers('3V3')).toBeUndefined();
		expect(FILS_FLASH.some((f) => nom(f.de) === 'IO0' && nom(f.a) === 'GND')).toBe(true);
	});

	test('en service : pas de port série, pas de pont IO0', () => {
		expect(FILS_SERVICE).toEqual([...FILS_RADIO, FILS_FLASH[0], FILS_FLASH[1]]);
		expect(bout(FILS_SERVICE, 'wt32').map(nom).filter((n) => ['IO0', 'TX0', 'RX0'].includes(n))).toEqual([]);
	});

	test('les quatre références et les trois volets de l’appartement', () => {
		expect(COMMANDE.fr.length).toBe(4);
		expect(budget).toEqual({ fr: '36,31 €', en: '€36.31' });
		expect(VOLETS.fr.map((v) => v.nom)).toEqual(['Volet salon 1', 'Volet salon 2', 'Volet de la chambre']);
		expect([...VOLETS.fr, ...VOLETS.en].every((v) => v.nom.length <= 20)).toBe(true);
	});

	test('progressions indépendantes et navigation dans les huit étapes', () => {
		const ids = [...MATERIEL.fr, ...ETAPES.fr].map(item => item.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids.every(id => id.startsWith('somfy-'))).toBe(true);
		expect(ETAPES.fr.map(step => step.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
	});

	test('descriptions lisibles', () => {
		expect(decrire({ cote: 'cc1101', n: 3 })).toBe('CC1101 broche 3 (GDO0)');
		expect(decrire(FILS_FLASH[0].de)).toBe('Adaptateur 5V');
	});
});
