import { describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { Box3, Mesh, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { station } from './src/lib/data/station';
import { connections, path } from './src/lib/data/wiring';

type Point = [number, number, number];
type Lead = [string, number, Point[]];
type Jumper = [string, number, Point, Point, [Point, number][], Point[]];
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const palette: Record<string, string> = {
	R: 'ed3329', G: '242531', O: 'ff8808', C: '048adb', B: '00a961', V: '9951eb',
	black: '16191d', blue: '2081d6', white: 'faf8ef', yellow: 'ffbc22', red: 'e33328', shell: 'deded7', jacket: '121920'
};
const point = ([x, y, z]: Point) => new Vector3(x, z, -y);

async function model(name: string) {
	const data = await Bun.file(`${import.meta.dir}/static/${name}.glb`).arrayBuffer();
	const { scene } = await loader.parseAsync(data, '');
	scene.updateMatrixWorld(true);
	return scene;
}

function source<T>(fn: 'breadboard' | 'carrier' | 'station'): Record<string, T> {
	const project = fn === 'station' ? 'niveau-bassin' : 'multicapteur-esp32';
	return JSON.parse(execFileSync('python3', ['-B', '-c', `import json, wiring; print(json.dumps(wiring.${fn}()))`], {
		cwd: `${import.meta.dir}/../projects/${project}/enclosure`, encoding: 'utf8'
	}));
}

function vertices(mesh: Mesh) {
	const pos = mesh.geometry.attributes.position;
	return Array.from({ length: pos.count }, (_, i) => new Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
}

// Test the actual packed surface, independently of vertex, index or primitive
// order. This also works when gltfpack merges wires of the same material.
function checkTube(meshes: Mesh[], [color, radius, points]: Lead, group: string) {
	const surface = meshes.filter(m => !Array.isArray(m.material) && m.material.name === palette[color]).flatMap(vertices);
	const centres = points.map(p => {
		const v = new Vector3(...p);
		if (group === 'panel') v.applyAxisAngle(new Vector3(1, 0, 0), 40 * Math.PI / 180).add(new Vector3(-191, -27.3, 134.6));
		return point(v.toArray());
	});
	const errors = centres.filter(c => !surface.some(v => Math.abs(c.distanceTo(v) - radius) < .018));
	expect(errors, `${group} ${color}: missing cable sections`).toEqual([]);
	return centres;
}

const proto = source<Jumper>('breadboard');
const carrier = source<Lead[]>('carrier');
const pond = source<Lead[]>('station');
const modules = ['bh1750', 'bme280', 'scd41', 'inmp441', 'ld2410c', 'pms5003'];
const terminals = { '3V3': [-1, 0], '5V': [-1, 18], GND: [1, 0], GPIO21: [1, 5], GPIO22: [1, 2],
	GPIO25: [-1, 8], GPIO32: [-1, 6], GPIO33: [-1, 7], GPIO16: [1, 11], GPIO17: [1, 10], GPIO14: [-1, 11], GPIO27: [-1, 10] };

// Read the placed headers in the checked-in KiCad boards.
// Transform from the PCB export origins to the assembly coordinates.
async function headers(project: string, board: string, originX: number, originY: number) {
	const pcb = await Bun.file(`${import.meta.dir}/../projects/${project}/hardware/${board}.kicad_pcb`).text();
	const result = new Map<string, { x: number; y: number; net: string }>();
	for (const part of pcb.split('\n\t(footprint ').slice(1)) {
		const ref = part.match(/\(property "Reference" "(J\d+)"/)?.[1];
		if (!ref) continue;
		const [, x, y, angle = 0] = part.match(/\(at ([\d.-]+) ([\d.-]+)(?: ([\d.-]+))?\)/)!;
		const turn = Number(angle) * Math.PI / 180;
		for (const pad of part.split('\n\t\t(pad "').slice(1)) {
			const [, id, u, v] = pad.match(/^(\d+)"[^\n]*\n\s*\(at ([\d.-]+) ([\d.-]+)(?: [\d.-]+)?\)/)!;
			const dx = Number(u) * Math.cos(turn) + Number(v) * Math.sin(turn);
			const dy = Number(v) * Math.cos(turn) - Number(u) * Math.sin(turn);
			result.set(`${ref}.${id}`, {
				x: Number(x) + dx - originX, y: originY - Number(y) - dy,
				net: pad.match(/\(net "\/([^"]+)"/)?.[1] ?? 'NC'
			});
		}
	}
	return result;
}

describe('3D harnesses', () => {
	test('placed KiCad pads, harness contacts and firmware signals agree', async () => {
		const mc = await headers('multicapteur-esp32', 'MC-A', 138, 91);
		const nb = await headers('niveau-bassin', 'NB-A', 103, 100);
		const check = (pad: { x: number; y: number }, [x, y]: Point) => {
			expect(pad.x).toBeCloseTo(x, 3);
			expect(pad.y).toBeCloseTo(y, 3);
		};
		const roles: Record<string, string[]> = {
			audioCable: ['VDD', 'GND', 'SCK', 'SD', 'WS', 'LR'], radarCable: ['VCC', 'GND', 'TX', 'RX'],
			bh1750Cable: ['VCC', 'GND', 'SCL', 'SDA'], bme280Cable: ['VIN', 'GND', 'SCL', 'SDA'],
			scd41Cable: ['VIN', 'GND', 'SCL', 'SDA'], harness: ['1VCC', '2GND', '5TX', '4RX']
		};
		const power: Record<string, string> = { '3V3': 'SENS_3V3', '5V': 'IN_5V', GND: 'GND' };
		const firmware = (name: string) => Bun.file(`${import.meta.dir}/../projects/multicapteur-esp32/firmware/${name}.yaml`).text();
		const main = await firmware('multicapteur'), pms = await firmware('pms5003');
		const settings: Record<string, string> = { SCL: 'scl', SDA: 'sda', TX: 'rx_pin', RX: 'tx_pin',
			SCK: 'i2s_bclk_pin', SD: 'i2s_din_pin', WS: 'i2s_lrclk_pin' };
		for (const [i, group] of Object.keys(roles).entries()) {
			const device = ['inmp441', 'ld2410c', 'bh1750', 'bme280', 'scd41', 'pms5003'][i];
			const pins = connections(device);
			for (const [j, role] of roles[group].entries()) {
				const pad = mc.get(`J${i + 3}.${j + 1}`)!;
				const wire = pins.find(p => p.id === `${device}_${role}`)!;
				check(pad, carrier[group][j][2][0]);
				expect(carrier[group][j][0]).toBe(proto[wire.id][0]);
				if (power[wire.terminal]) {
					expect(pad.net).toBe(power[wire.terminal]);
				} else {
					const [side, index] = terminals[wire.terminal as keyof typeof terminals];
					expect(pad.net).toBe(mc.get(`J${side < 0 ? 1 : 2}.${index + 1}`)!.net);
					expect(pad.net).toEndWith(`_${wire.terminal.slice(4)}`);
					const key = settings[role.replace(/^\d/, '')];
					expect(group === 'harness' ? pms : main).toContain(`${key}: ${wire.terminal}`);
				}
			}
		}
		for (const ref of ['J4.5', 'J8.5']) expect(mc.get(ref)?.net).toBe('NC');
		for (const i of [0, 1]) {
			const pad = mc.get(`J9.${i + 1}`)!;
			check(pad, carrier.power[i][2][0]);
			expect(pad.net).toBe(i ? 'GND' : 'IN_5V');
			check(nb.get(`J2.${1 + 2 * i}`)!, pond.feed[2 + 2 * i][2].at(-1)!);
		}
		for (const [i, net] of ['VE_3V3', 'GND', 'NC', 'A02_TX'].entries()) {
			const pad = nb.get(`J3.${i + 1}`)!;
			expect(pad.net).toBe(net);
			if (i !== 2) expect(pad.x).toBeCloseTo(pond.probe[i === 3 ? 3 : i + 1][2].at(-1)![0], 3);
		}
		expect(nb.get('J2.9')?.net).toBe('UART_GPIO18');
		const sender = await Bun.file(`${import.meta.dir}/../projects/niveau-bassin/firmware/src/main.cpp`).text();
		expect(sender).toContain('sensorRx = 18');
		expect(sender).toContain('vext = 36');

		// NB-B: the wires in the 3D view end on the terminals of the board.
		const b = await headers('niveau-bassin', 'NB-B', 103, 100);
		for (const [ref, net, lead] of [
			['J3.1', 'LOOP_24V', pond.loop[1]], ['J3.2', 'LOOP_RET', pond.loop[2]],
			['J4.1', 'IN_5V', pond.feedB[1]], ['J4.2', 'GND', pond.feedB[2]], ['J4.3', 'AXON_SENSE', pond.feedB[3]]
		] as const) {
			const pad = b.get(ref)!;
			expect(pad.net).toBe(net);
			expect(lead[2].at(-1)![ref.startsWith('J3') ? 0 : 1]).toBeCloseTo(ref.startsWith('J3') ? pad.x : pad.y, 3);
		}
		expect([b.get('J1.1')?.net, b.get('J1.2')?.net, b.get('J2.1')?.net, b.get('J2.3')?.net]).toEqual(['VE_3V3', 'GND', 'IN_5V', 'GND']);
		expect([b.get('J1.6')?.net, b.get('J1.7')?.net, b.get('J1.19')?.net]).toEqual(['SCL_GPIO33', 'SDA_GPIO34', 'AXON_GPIO2']);
		expect(sender).toContain('scl = 33, sda = 34');
		expect(sender).toContain('pond::pressure ? 2 : 4');
	});

	test('every breadboard path connects the selected pin to the correct ESP32 header via the right rail or five-hole strip', () => {
		const pins = modules.flatMap(id => connections(id));
		const used = new Set<string>();
		expect(new Set(pins.map(p => p.id)).size).toBe(pins.length);
		for (const wire of pins) {
			const route = path(wire);
			if (!wire.color) {
				expect(route).toEqual([]);
				continue;
			}
			let [,, start, end] = proto[wire.id];
			for (const [i, id] of route.entries()) {
				used.add(id);
				if (!i) continue;
				const [,, a, b] = proto[id];
				if (id === 'inmp441_GND') {
					expect(end.slice(0, 2)).toEqual(a.slice(0, 2));
				} else if (id.startsWith('bus_')) {
					expect(end[1]).toBe(b[1]);
					expect(end[0]).toBeGreaterThan(25.96);
					expect(end[0]).toBeLessThan(37);
				} else {
					expect(end[0]).toBe(b[0]);
				}
				end = id === 'inmp441_GND' ? b : a;
			}
			const [side, index] = terminals[wire.terminal as keyof typeof terminals];
			const contact = new Vector3(side * 12.7, (9 - index) * 2.54, 0).multiplyScalar(1.18)
				.applyAxisAngle(new Vector3(0, 0, 1), -Math.PI / 60).add(new Vector3(-29, 3, 10.68));
			expect(contact.distanceTo(new Vector3(...end))).toBeLessThan(.001);
			expect(start).not.toEqual(end);
		}
		expect([...used].sort()).toEqual(Object.keys(proto).sort());
	});

	test('packed prototype has one wire, both anchors and seated connector housings per lead', async () => {
		const scene = await model('montage-esp32');
		const sockets = new Set<string>();
		for (const [name, [color, r, start, end, ends, points]] of Object.entries(proto)) {
			const node = scene.getObjectByName(name)!;
			const meshes: Mesh[] = [];
			node.traverse(m => { if (m instanceof Mesh) meshes.push(m); });
			checkTube(meshes, [color, r, points], name);
			for (const [label, p] of [['Start', start], ['End', end]] as const) {
				const anchor = scene.getObjectByName(name + label)!;
				expect(anchor.getWorldPosition(new Vector3()).distanceTo(point(p))).toBeLessThan(.01);
			}
			const housings = meshes.filter(m => !Array.isArray(m.material) && m.material.name === '131418').flatMap(vertices);
			for (const [p, h] of ends) {
				expect(sockets.has(p.join())).toBe(false);
				sockets.add(p.join());
				const exit = point(p).add(new Vector3(0, h, 0));
				const edge = p.join() === start.join() ? points[0] : points.at(-1)!;
				expect(point(edge).distanceTo(exit)).toBeLessThan(.001);
				for (const q of [point(p), exit]) {
					expect(housings.some(v => Math.abs(v.distanceTo(q) - Math.SQRT2 * 1.07) < .015)).toBe(true);
				}
			}
		}
	});

	test('MC-A plug order, crossed UART connections and spare contacts', () => {
		const ports: Record<string, [number, number, string]> = {
			audioCable: [-38, 8, 'RGCBVG'], radarCable: [24, -18, 'OGCB'],
			bh1750Cable: [28, 17, 'RGBC'], bme280Cable: [28, 5.5, 'RGBC'], scd41Cable: [28, -6, 'RGBC'],
			harness: [-38, -9, 'OGBC'], power: [-37, -26, 'OG']
		};
		for (const [name, [x, y, sequence]] of Object.entries(ports)) {
			const leads = carrier[name].filter(([c]) => c !== 'jacket');
			expect(leads.map(([c]) => c).join('')).toBe(sequence);
			for (const [i, [,, points]] of leads.entries()) {
				expect(points[0]).toEqual([x + i * 2.5, y, 19.5]);
				if (name === 'audioCable') {
					const length = points.slice(1).reduce((s, p, i) => s + point(p).distanceTo(point(points[i])), 0);
					expect(length).toBeLessThanOrEqual(50);
				}
			}
		}
		// Acoustic side of the same INMP441: reflected, not a second pin order.
		expect(carrier.audioCable.map(([,, p]) => p.at(-1)!.map(v => Number(v.toFixed(2))))).toEqual([
			[-47.31, 38.94, 32], [-47.31, 45.06, 32], [-36.69, 38.94, 32],
			[-42, 35.87, 32], [-36.69, 45.06, 32], [-42, 48.13, 32]
		]);
		expect(carrier.radarCable.map(([,, p]) => p.at(-1)![0])).toEqual([35.08, 32.54, 24.92, 27.46]);
		expect(carrier.harness.map(([,, p]) => p.at(-1)![0])).toEqual([1, 2, 5, 4].map(i => -73 + (6 + (i - 1) * 1.4) * 38 / 45));
	});

	test('NB-A: battery and solar are exclusive, E2 and JP1 seated, J3.3 and J2.2 unused', () => {
		for (const [i, view] of station.fr.entries()) {
			const translated = station.en[i];
			expect(translated.groups).toEqual(view.groups);
			expect(translated.labels.map(l => l.slice(1))).toEqual(view.labels.map(l => l.slice(1)));
			for (const groups of [view.groups, view.ivory ?? []]) {
				if (groups.includes('pack')) expect(groups).not.toContain('feed');
				if (groups.includes('feed') || groups.includes('feedB')) expect(groups).toContain('m8');
				expect(groups.includes('board') && groups.includes('boardB')).toBe(false);
			}
		}
		expect(pond.coax[0][2][0]).toEqual([37.4, 23.88, 33]);
		expect(pond.house[0][2][0]).toEqual([6.4, 17.5, 15.65]);
		expect(pond.pack.map(([c,, p]) => [c, p.at(-1)])).toEqual([['red', [30.375, 39.3, 28]], ['black', [31.625, 39.3, 28]]]);
		expect(pond.feed[0][2][0]).toEqual(pond.m8[0][2][0]);
		expect(pond.feed.slice(1).map(([c,, p]) => [c, p.at(-1)])).toEqual([
			['red', [-52, -12, 19]], ['red', [41.16, 28.5, 15.85]], ['black', [-35, -12, 19]],
			['black', [41.16, 23.42, 15.85]], ['white', [-51, -31, 22]], ['yellow', [-28, -31, 22]]
		]);
		expect(pond.probe.slice(1).map(([c,, p]) => [c, p.at(-1)])).toEqual([
			['red', [-1.6, -27.2, 23.3]], ['black', [3.48, -27.2, 23.3]],
			['yellow', [13.64, -27.2, 23.3]], ['blue', [9, -35, 23]]
		]);
	});
});

const variants = station.fr.flatMap(view => view.ivory ? [view.groups, view.ivory] : [view.groups]);
const jumpers = Object.fromEntries(Object.entries(proto).map(([name, [c, r,,,, p]]) => [name, [[c, r, p]]])) as Record<string, Lead[]>;

function sample(group: string, i: number, lead: Lead, meshes: Mesh[]) {
	const [color, radius] = lead;
	const centres = checkTube(meshes, lead, group);
	const id = `${group}.${i}`;
	const segments = centres.slice(1).map((b, j) => {
		const a = centres[j];
		const steps = Math.ceil(a.distanceTo(b) / .12);
		expect(steps, `${id}: zero-length segment`).toBeGreaterThan(0);
		if (j > 0) {
			const c = centres[j - 1];
			const angle = a.clone().sub(c).angleTo(b.clone().sub(a));
			// A bend tighter than the jacket radius folds the inside of the tube.
			if (angle > 1e-5) expect(c.distanceTo(b) / (2 * Math.sin(angle)), id).toBeGreaterThan(radius);
		}
		return {
			bounds: new Box3().setFromPoints([a, b]).expandByScalar(radius + .08),
			points: Array.from({ length: steps + 1 }, (_, k) => new Vector3().lerpVectors(a, b, k / steps))
		};
	});
	return { group, id, radius, color: palette[color], centres, segments,
		bounds: new Box3().setFromPoints(centres).expandByScalar(radius + .08) };
}

type Cable = ReturnType<typeof sample>;

function checkPair(a: Cable, b: Cable) {
	if (!a.bounds.intersectsBox(b.bounds)) return;
	// Only the jacket lip can touch the strands it contains. The two
	// halves of the W265 butt together at the centre of its gland.
	const joint = [a, b].map(w => w.id).sort().join(' ');
	let lip: Vector3 | undefined;
	if (/^probe\.0 probe\.[1-4]$/.test(joint)) lip = point([6, -42, 24]);
	if (/^feed\.0 feed\.[1356]$/.test(joint)) lip = point([-39, -25, 29]);
	if (/^feedB\.0 feedB\.[1-4]$/.test(joint)) lip = point([-39, -25, 29]);
	if (/^loop\.0 loop\.[1-3]$/.test(joint)) lip = point([6, -42, 24]);
	if (joint === 'feed.0 m8.0' || joint === 'feedB.0 m8.0') lip = point([-39, -54, 37]);
	if (/^power\.[01] power\.2$/.test(joint)) lip = point([-37, -49, 14]);
	const limit = a.radius + b.radius + .08;
	for (const s of a.segments) for (const t of b.segments) {
		if (!s.bounds.intersectsBox(t.bounds)) continue;
		for (const p of s.points) for (const q of t.points) {
			if (p.distanceToSquared(q) >= limit * limit) continue;
			if (lip && Math.max(lip.distanceTo(p), lip.distanceTo(q)) < limit + 1.5) continue;
			throw new Error(`${joint} overlap or clearance < 0.08 mm near ${p.toArray()}`);
		}
	}
}

function attachment(w: Cable, group: string, p: Vector3) {
	const start = p.distanceTo(w.centres[0]);
	const end = p.distanceTo(w.centres.at(-1)!);
	// Contact faces of pins, sockets, caps and strain reliefs, not the
	// enclosing walls. Glands are modelled as solid sleeves in the GLB.
	if (Math.min(start, end) < w.radius + .75) return true;
	if (['probe.0', 'loop.0'].includes(w.id) && group.startsWith('sensorPort')) return Math.hypot(p.x - 6, p.y - 24) < .1;
	if (['feed.0', 'feedB.0', 'm8.0'].includes(w.id) && group.startsWith('solarPort')) return Math.hypot(p.x + 39, p.y - 37) < .3;
	if (w.id === 'coax.0' && group.startsWith('radio')) return Math.hypot(p.x - 50, p.y - 36) < .7;
	if (w.id === 'power.2' && group === 'power') return p.z > 56 && Math.hypot(p.x + 37, p.y - 14) < .1;
	if (w.id === 'house.0' && group === 'house') return start < 2.3 || end < 3.4;
	if (w.id === 'coax.0' && group === 'coax') return start < 2.4;
	if (w.id === 'probe.0' && group === 'probe') return end < 4.6;
	if (w.id === 'probe.4' && group === 'probe') return end < 3.3;
	if (w.id === 'm8.0' && group === 'm8') return end < 3.9;
	if (w.id === 'site.0' && group === 'site') return start < 2.6 || end < 2.1;
	if (w.id === 'support.0' && group === 'support') return end < 2.6;
	if (w.id === 'supportB.0' && group === 'supportB') return end < 2.6;
	if (w.id === 'supportB.1' && group === 'panelB') return start < 1.2 || end < 1.5;
	if (w.id === 'loop.0' && group === 'loop') return end < 8;
	// The probe cable goes through the water surface.
	if (w.id === 'siteB.0' && group === 'summer') return true;
	// Gland, cable grip on the post, sleeve over the edge, then the probe.
	if (w.id === 'siteB.0' && group === 'siteB') return start < 2.6 || Math.abs(p.y - 116) < 2 || end < 1.5;
	if (w.group === 'pack' && group === 'pack') return start < 1.9;
	if (w.group === 'panel' && group === 'panel') return start < 1.2 || end < 1.5;
	if (w.group.startsWith('feed') && group === w.group) return end < 2.2;
}

function checkSurface(group: string, mesh: Mesh, cables: Cable[]) {
	const vertices3D = vertices(mesh);
	const bounds = new Box3().setFromPoints(vertices3D);
	const relevant = cables.filter(w => w.bounds.intersectsBox(bounds));
	if (!relevant.length) return;
	const indices = mesh.geometry.index!.array;
	const triangle = new Triangle(), closest = new Vector3(), box = new Box3();
	// A Blender export may merge some black cable faces into the same
	// primitive as the screw terminals. Exclude only the tube rings.
	const matching = relevant.filter(w => w.group === group && !Array.isArray(mesh.material) && w.color === mesh.material.name);
	const ring = vertices3D.map(v => matching.some(w => w.centres.some(c => Math.abs(v.distanceTo(c) - w.radius) < .02)));
	for (let i = 0; i < indices.length; i += 3) {
		const a = indices[i], b = indices[i + 1], c = indices[i + 2];
		if (ring[a] && ring[b] && ring[c]) continue;
		triangle.set(vertices3D[a], vertices3D[b], vertices3D[c]);
		box.setFromPoints([triangle.a, triangle.b, triangle.c]);
		for (const w of relevant) {
			if (!w.bounds.intersectsBox(box)) continue;
			for (const segment of w.segments) {
				if (!segment.bounds.intersectsBox(box)) continue;
				for (const p of segment.points) {
					if (p.distanceTo(triangle.closestPointToPoint(p, closest)) > w.radius + .08) continue;
					if (!attachment(w, group, p)) throw new Error(`${w.id} contacts ${group} near ${p.toArray()}`);
				}
			}
		}
	}
}

for (const [file, wires] of [['montage-esp32', jumpers], ['finition-esp32', carrier], ['bassin/station', pond]] as const) {
	test(`${file}: coloured tubes match source paths and clear other leads and the packed meshes`, async () => {
		const scene = await model(file);
		const groups = new Map(scene.children.map(node => {
			const meshes: Mesh[] = [];
			node.traverse(child => { if (child instanceof Mesh) meshes.push(child); });
			return [node.name, meshes] as const;
		}));
		if (wires === pond) for (const view of variants) for (const name of view) expect(groups.has(name), name).toBe(true);
		const together = (a: string, b: string) => wires !== pond || variants.some(g => g.includes(a) && g.includes(b));
		const cables = Object.entries(wires).flatMap(([name, leads]) =>
			leads.map((lead, i) => sample(name, i, lead, groups.get(name)!)));
		for (const [i, a] of cables.entries()) {
			for (const b of cables.slice(0, i)) if (together(a.group, b.group)) checkPair(a, b);
		}
		for (const [name, meshes] of groups) {
			const visible = cables.filter(w => together(w.group, name));
			for (const mesh of meshes) checkSurface(name, mesh, visible);
		}
	});
}
