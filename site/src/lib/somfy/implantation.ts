import type { Assembly } from '../montage';
import { ADAPTATEUR, CC1101, SCHEMAS, WT32, type Extremite, type Fil, type Schema } from './montage';

export type Point = [number, number, number];

// Repère du schéma : X vers la droite, Y en hauteur, Z vers le bas de la vue à plat.
// Les espacements sont amplifiés pour lire les inscriptions et séparer les fiches.
export function pin(e: Extremite): Point {
	if (e.cote === 'wt32') return [2 + e.i * 3.6, 1, e.rangee === 'haut' ? -12 : 12];
	if (e.cote === 'cc1101') return [e.n % 2 ? -11 : -15, 1, 30 - Math.floor((e.n - 1) / 2) * 4];
	return [-35 + ADAPTATEUR.indexOf(e.broche) * 4, 1, -15];
}

export function trajet(fil: Fil): Point[] {
	const [x, , z] = pin(fil.de);
	const [u, , v] = pin(fil.a);
	const milieu: Point[] = [];
	if (fil.de.cote === 'wt32') {
		milieu.push([x - 1, 16, z + 7], [x + 1.8, 17, z + 10], [u + 1, 16, v + 7]);
	} else if (fil.de.cote === 'adaptateur') {
		if (v < 0) {
			const offset = fil.de.broche === '5V' ? 5 : 0;
			milieu.push([x + 8, 16, -26 - offset], [14, 18, -27 - offset], [u - 2, 15, -21 - offset]);
		} else {
			const offset = fil.de.broche === 'TXD' ? 5 : 0;
			milieu.push([x + offset, 15 + offset, -6], [u - 10, 15 + offset, 10 + offset]);
		}
	} else if (v < 0) {
		milieu.push([x + 4, 17, z - 5], [-6, 19, -7], [4, 16, -18], [u - 4, 15, -17]);
	} else {
		const arc = 12 - fil.de.n * 1.35;
		milieu.push([x + 6, 15 + arc / 3, z + 3], [(x + u) / 2, 17 + arc / 2, z + arc], [u - 3, 15, v + 5 + arc]);
	}
	return [[x, 10, z], ...milieu, [u, 10, v]];
}

export const filId = (fil: Fil) => `fil-${JSON.stringify(fil.de)}`;

export function assembly(vue: Schema, selection?: Fil): Assembly {
	const fils = selection ? [selection] : SCHEMAS[vue].fils;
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
			const [x, , z] = pin(e);
			const name = e.cote === 'cc1101' ? `${e.n} · ${CC1101[e.n - 1].nom}`
				: e.cote === 'wt32' ? WT32[e.rangee][e.i].nom : e.broche;
			labels.push([name, x, -z, 10]);
		}
	}
	return {
		groups, labels,
		target: vue === 'flash' ? [10, 4, -13] : [0, 4, vue === 'radio' ? 4 : -6],
		angle: [34, 255, 135], width: vue === 'flash' ? 133 : 162, height: vue === 'flash' ? 87 : 102
	};
}
