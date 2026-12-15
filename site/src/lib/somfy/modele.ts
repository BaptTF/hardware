import {
	BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, Group, Mesh,
	MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, TubeGeometry, Vector3
} from 'three';
import { ADAPTATEUR, CC1101, COULEURS, FILS_FLASH, FILS_RADIO, WT32, type Extremite } from './montage';
import { EMBASE, FICHE, RAYON, SORTIE, filId, pin, trajet } from './implantation';

const noir = '#25272b';
const or = '#e8aa4c';
const acier = '#d2d4d5';
const cuivre = '#d59b68';

export function modele() {
	const root = new Group();
	const materials = new Map<string, MeshStandardMaterial>();
	let group: Group;

	function piece(name: string) {
		group = new Group();
		group.name = name;
		root.add(group);
	}

	function material(color: string) {
		let mat = materials.get(color);
		if (!mat) {
			const metal = [or, acier, cuivre].includes(color);
			mat = new MeshStandardMaterial({ color, metalness: metal ? .75 : .04, roughness: metal ? .31 : .52 });
			materials.set(color, mat);
		}
		return mat;
	}

	function box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
		const mesh = new Mesh(new BoxGeometry(w, h, d), material(color));
		mesh.position.set(x, y, z);
		group.add(mesh);
		return mesh;
	}

	function cyl(x: number, y: number, z: number, r: number, h: number, color: string, axis: 'x' | 'y' | 'z' = 'y') {
		const mesh = new Mesh(new CylinderGeometry(r, r, h, 24), material(color));
		mesh.position.set(x, y, z);
		if (axis === 'x') mesh.rotation.z = Math.PI / 2;
		if (axis === 'z') mesh.rotation.x = Math.PI / 2;
		group.add(mesh);
	}

	// One printed overlay per board, with the same pin names as the 2D diagram.
	function print(x: number, y: number, z: number, w: number, d: number, paint: (ctx: CanvasRenderingContext2D) => void) {
		const canvas = document.createElement('canvas');
		canvas.width = w * 20;
		canvas.height = d * 20;
		const ctx = canvas.getContext('2d')!;
		ctx.scale(20, 20);
		ctx.translate(w / 2 - x, d / 2 - z);
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillStyle = '#fffce9';
		paint(ctx);
		const map = new CanvasTexture(canvas);
		map.colorSpace = SRGBColorSpace;
		map.anisotropy = 4;
		const mesh = new Mesh(new PlaneGeometry(w, d), new MeshStandardMaterial({ map, alphaTest: .4 }));
		mesh.rotation.x = -Math.PI / 2;
		mesh.position.set(x, y, z);
		group.add(mesh);
	}

	function contact(e: Extremite) {
		const [x, y, z] = pin(e);
		if (e.cote === 'cc1101' && e.n === 1) box(x, y, z, 3.5, .24, 3.5, or);
		else cyl(x, y, z, 1.38, .24, or);
		box(x, y + EMBASE / 2, z, 2.52, EMBASE, 2.52, '#17191b');
		box(x, y + 3.8, z, .82, 6, .82, or);
		cyl(x, -1, z, .93, .6, acier);
	}

	function chip(x: number, y: number, z: number, side = 1) {
		box(x, y + side * .85, z, 9, 1.7, 6, '#161719');
		cyl(x - 3.3, y + side * 1.7, z + 1.8, .38, .1, '#686865');
		for (let i = 0; i < 8; i++) {
			box(x - 3.5 + i, y + side * .38, z, .51, .62, 8, acier);
		}
	}

	function capacitor(x: number, z: number, side = 1) {
		box(x, side * 1.48, z, 1.4, .92, 3.1, acier);
		box(x, side * 1.52, z, 1.46, 1, 1.9, '#ab7c52');
	}

	piece('wt32');
	box(29, 0, 0, 70, 2, 29, '#1d2326');
	for (const rangee of ['haut', 'bas'] as const) {
		WT32[rangee].forEach((_, i) => contact({ cote: 'wt32', rangee, i }));
	}
	print(29, 1.04, 0, 69, 28, ctx => {
		ctx.font = 'bold 3px monospace';
		ctx.fillText('WT32-ETH01', 23, -.9);
		ctx.font = '1.45px monospace';
		ctx.fillText('WIRELESS TAG   /   ESP32', 23, 2.2);
		ctx.strokeStyle = '#e8e5d9';
		ctx.lineWidth = .14;
		ctx.strokeRect(49, -8, 13, 16);
		ctx.fillText('RJ45 >', 55.5, 0);
		ctx.font = 'bold 1.42px monospace';
		for (const rangee of ['haut', 'bas'] as const) {
			WT32[rangee].forEach((b, i) => {
				const [x, , z] = pin({ cote: 'wt32', rangee, i });
				ctx.save();
				ctx.translate(x, z * .78);
				ctx.rotate(rangee === 'haut' ? Math.PI / 2 : -Math.PI / 2);
				ctx.textAlign = 'left';
				ctx.fillText(b.nom, 0, 0);
				ctx.restore();
			});
		}
	});
	// Component side faces down so the numbered headers match the guide.
	box(9, -2, 0, 27, 2, 18, '#19352e');
	box(12, -4.1, 0, 17.8, 2.5, 16, acier);
	for (let i = 0; i < 6; i++) box(-1, -3.1, -7 + i * 2.7, 5, .3, .6, cuivre);
	chip(33, -1, 0, -1);
	for (const x of [24, 27, 39, 42, 45]) for (const z of [-6, 6]) capacitor(x, z, -1);
	box(57, -7, 0, 18, 13, 17, acier);
	box(66, -7, 0, .5, 9.6, 14, '#36383a');
	box(66.3, -6, 0, .2, 6.2, 11.8, '#111313');
	for (let i = 0; i < 8; i++) box(66.45, -4, -4.55 + i * 1.3, .3, 1.65, .55, or);
	for (const z of [-5, 5]) box(66.4, -11, z, .5, 1.3, 2, z < 0 ? '#cda632' : '#47bc67');

	piece('adaptateur');
	box(-27, 0, -25, 27, 2, 25, '#353a3d');
	box(-27, 2.1, -43, 14, 5, 13, acier);
	box(-27, 2.1, -49.5, 12.8, 3.8, .3, '#27292a');
	for (const x of [-30.5, -23.5]) box(x, 4.65, -44, 2.8, .12, 3.2, '#3a3c3c');
	chip(-31, 1, -26);
	capacitor(-38, -24);
	capacitor(-16, -32);
	box(-20, 2.1, -26, 3, 2, 9, noir);
	box(-20, 4, -27, 3.5, 4, 5.5, '#ee6120');
	box(-20, 4, -23, .8, 4.5, .8, or);
	ADAPTATEUR.forEach(broche => contact({ cote: 'adaptateur', broche }));
	print(-27, 1.04, -25, 26, 24, ctx => {
		ctx.font = 'bold 1.75px monospace';
		ctx.fillText('CH340G', -30, -33);
		ctx.fillText('S1', -20, -32);
		ctx.font = 'bold 1.3px monospace';
		ctx.fillText('3V3', -16, -28);
		ctx.fillText('5V', -16, -23);
		ADAPTATEUR.forEach(broche => ctx.fillText(broche, pin({ cote: 'adaptateur', broche })[0], -18.5));
	});

	piece('cc1101');
	box(-27.25, 0, 24, 40.5, 2, 21, '#096151');
	chip(-31, 1, 24);
	for (const x of [-41, -38, -24]) for (const z of [20, 28]) capacitor(x, z);
	box(-31, 1.9, 31, 7, 1.8, 2.7, acier);
	CC1101.forEach(b => contact({ cote: 'cc1101', n: b.n }));
	print(-27.25, 1.04, 24, 40, 20, ctx => {
		ctx.font = 'bold 2.15px monospace';
		ctx.fillText('CC1101', -31, 16.8);
		ctx.font = 'bold 1.65px monospace';
		for (const { n } of CC1101) {
			const [x, , z] = pin({ cote: 'cc1101', n });
			ctx.fillText(String(n), x + (n % 2 ? 2.6 : -2.6), z);
		}
		ctx.fillStyle = '#ffd465';
		ctx.fillText('▲ 1', -11, 33);
	});
	box(-46, 2.8, 24, 5, 6, 6, or);
	cyl(-51, 3, 24, 2.8, 6, or, 'x');
	for (let i = 0; i < 5; i++) cyl(-49 - i, 3, 24, 3, .45, cuivre, 'x');
	cyl(-56, 3, 24, 4.1, 6, or, 'x');
	cyl(-62, 3, 24, 4.4, 7, noir, 'x');
	cyl(-65, 3, 24, 4.6, 9, '#15181b');
	cyl(-65, 3, 14, 4, 18, noir, 'z');
	for (let i = 0; i < 4; i++) cyl(-65, 3, 9 + i * 2, 4.24, .7, '#101216', 'z');
	cyl(-65, 3, -8, 2.8, 28, noir, 'z');
	cyl(-65, 3, -22, 2.65, 1, '#171a1b', 'z');

	for (const fil of [...FILS_RADIO, ...FILS_FLASH]) {
		piece(filId(fil));
		const path = new CatmullRomCurve3(trajet(fil).map(p => new Vector3(...p)));
		group!.add(new Mesh(new TubeGeometry(path, 128, RAYON, 10), material(COULEURS[fil.couleur])));
		for (const e of [fil.de, fil.a]) {
			const [x, y, z] = pin(e);
			box(x, y + EMBASE + FICHE / 2, z, 2.76, FICHE, 2.76, '#252527');
			box(x, y + SORTIE - .5, z, 2.8, 1, 2.8, COULEURS[fil.couleur]);
		}
	}
	return root;
}
