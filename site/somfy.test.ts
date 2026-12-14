import { describe, expect, test } from 'bun:test';
import { COMMANDE, MATERIEL, VOLETS, budget } from './src/lib/somfy/installation';
import { CC1101, ENTREE_SEULE, FILS_FLASH, FILS_RADIO, FILS_SERVICE, REGLAGES_RADIO, WT32, decrire, gpio, type Extremite, type Fil } from './src/lib/somfy/montage';
import { ETAPES } from './src/lib/somfy/tutoriel';
import { assembly, filId, pin, trajet } from './src/lib/somfy/implantation';

const cle = (e: Extremite) => JSON.stringify(e);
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
				for (const [point, broche] of [[chemin[0], fil.de], [chemin.at(-1)!, fil.a]] as const) {
					const [x, , z] = pin(broche);
					expect(point).toEqual([x, 10, z]);
				}
			}
		}
	});

	test('chaque broche du CC1101 a un fil, une seule fois', () => {
		expect(bout(FILS_RADIO, 'cc1101').map((e) => (e.cote === 'cc1101' ? e.n : 0)).sort()).toEqual(CC1101.map((b) => b.n));
	});

	test('une broche de la WT32 ne reçoit qu’un fil par schéma', () => {
		for (const fils of [FILS_FLASH, FILS_RADIO, FILS_SERVICE]) {
			const ks = bout(fils, 'wt32').map(cle);
			expect(ks.filter((k, i) => ks.indexOf(k) !== i)).toEqual([]);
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
		expect(COMMANDE.length).toBe(4);
		expect(budget).toBe('36,31 €');
		expect(VOLETS.map((v) => v.nom)).toEqual(['Volet salon 1', 'Volet salon 2', 'Volet de la chambre']);
		expect(VOLETS.every((v) => v.nom.length <= 20)).toBe(true);
	});

	test('progressions indépendantes et navigation dans les huit étapes', () => {
		const ids = [...MATERIEL, ...ETAPES].map(item => item.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids.every(id => id.startsWith('somfy-'))).toBe(true);
		expect(ETAPES.map(step => step.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
	});

	test('descriptions lisibles', () => {
		expect(decrire({ cote: 'cc1101', n: 3 })).toBe('CC1101 broche 3 (GDO0)');
		expect(decrire(FILS_FLASH[0].de)).toBe('Adaptateur 5V');
	});
});
