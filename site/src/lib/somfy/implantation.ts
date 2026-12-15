import type { Assembly } from '../montage';
import { USB_EN_HAUT, CC1101, SCHEMAS, WT32, pinId, type Extremite, type Fil, type Schema } from './montage';

export type Point = [number, number, number];
export const RAYON = .68;
export const EMBASE = 1.52;
export const FICHE = 7.5;
export const SORTIE = EMBASE + FICHE + .5;

// Repère du schéma : X vers la droite, Y en hauteur, Z vers le bas de la vue à plat.
// Les espacements sont amplifiés pour lire les inscriptions et séparer les fiches.
export function pin(e: Extremite): Point {
	if (e.cote === 'wt32') return [2 + e.i * 3.6, 1, e.rangee === 'haut' ? -12 : 12];
	if (e.cote === 'cc1101') return [e.n % 2 ? -11 : -15, 1, 30 - Math.floor((e.n - 1) / 2) * 4];
	return [-35 + USB_EN_HAUT.indexOf(e.broche) * 4, 1, -15];
}

// Séparer les croisements en hauteur. Les broches paires sortent au-dessus
// des impaires, le VCC contourne le connecteur par la gauche.
const radio: Record<number, Point[]> = {
	1: [[-7, 16, 35], [10, 18, 42], [36, 18, 37], [45, 15, 20]],
	2: [[-19, 21, 26], [-13, 24, 6], [-4, 21, -14], [12, 17, -19], [30, 15, -17]],
	3: [[-6, 16, 30], [12, 17, 36], [33, 17, 32], [41, 15, 19]],
	4: [[-8, 23, 28], [10, 24, 32], [24, 22, 28], [31, 17, 19]],
	5: [[-5, 16, 25], [10, 17, 28], [22, 16, 24], [27, 15, 18]],
	6: [[-8, 21, 23], [7, 22, 25], [18, 20, 22], [23, 16, 17]],
	7: [[-5, 16, 17], [11, 16, 10], [27, 16, 6], [36, 15, 8]],
	8: [[-8, 21, 16], [8, 23, 13], [25, 21, 12], [32, 17, 12]]
};

export function trajet(fil: Fil): Point[] {
	const [x, y, z] = pin(fil.de);
	const [u, h, v] = pin(fil.a);
	const flash: Partial<Record<typeof USB_EN_HAUT[number], Point[]>> = {
		'5V': [[-14, 17, -22], [8, 19, -25], [32, 18, -23], [41, 16, -18]],
		GND: [[-35, 18, -23], [-20, 22, -30], [9, 23, -31], [32, 23, -27], [38, 20, -19]],
		TXD: [[-21, 17, -8], [-10, 19, 1], [2, 17, 6]],
		RXD: [[-29, 17, -5], [-15, 18, 9], [-3, 16, 13]]
	};
	const milieu: Point[] = fil.de.cote === 'cc1101' ? radio[fil.de.n]
		: fil.de.cote === 'adaptateur' ? flash[fil.de.broche]!
		: [[x - 1, 16, 17], [x, 17, 21], [u, 17, 21], [u + 1, 16, 17]];
	return [[x, y + SORTIE, z], [x, y + SORTIE + 2.4, z], ...milieu, [u, h + SORTIE + 2.4, v], [u, h + SORTIE, v]];
}

export const filId = (fil: Fil) => `fil-${pinId(fil.de)}-${pinId(fil.a)}`;

export function assembly(vue: Schema, selection?: Fil): Assembly {
	const fils = selection ? [selection] : SCHEMAS.fr[vue].fils;
	const groups = ['wt32', ...fils.map(filId)];
	const labels: Assembly['labels'] = [['WT32-ETH01', 24, 0, 2]];
	if (vue !== 'radio') {
		groups.push('adaptateur');
		labels.push(['CH340G', -27, 25, 4]);
	}
	if (vue !== 'flash') {
		groups.push('cc1101');
		labels.push(['CC1101', -31, -24, 4]);
	}
	if (selection) {
		labels.length = 0;
		for (const e of [selection.de, selection.a]) {
			const [x, y, z] = pin(e);
			const name = e.cote === 'cc1101' ? `${e.n} · ${CC1101[e.n - 1].nom}`
				: e.cote === 'wt32' ? WT32[e.rangee][e.i].nom : e.broche;
			labels.push([name, x, -z, y + SORTIE]);
		}
	}
	return {
		groups, labels,
		target: vue === 'flash' ? [12, 4, -14] : [-2, 4, vue === 'radio' ? 10 : -4],
		angle: [18, 300, 115], width: vue === 'flash' ? 127 : 158, height: vue === 'service' ? 111 : 92
	};
}
