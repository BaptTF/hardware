import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

describe('public 3D scan', () => {
	for (const name of ['scan', 'scan-2k']) test(`${name}.glb only holds the anonymous block`, () => {
		const file = readFileSync(`${import.meta.dir}/static/bassin/${name}.glb`);
		const size = file.readUInt32LE(12);
		const text = file.subarray(20, 20 + size).toString();
		const scene = JSON.parse(text);
		expect(scene.nodes.map((node: { name?: string }) => node.name).filter(Boolean)).toEqual(['scan']);
		expect(text).not.toMatch(/scaniverse|extras|copyright|\d{4}-\d{2}-\d{2}/i);
		expect(scene.images).toHaveLength(1);
		const { byteOffset = 0, byteLength } = scene.bufferViews[scene.images[0].bufferView];
		const picture = file.subarray(28 + size + byteOffset, 28 + size + byteOffset + byteLength);
		expect(picture.subarray(8, 12).toString()).toBe('WEBP');
		// Walk the RIFF chunks: pixels only, no EXIF or XMP.
		const chunks: string[] = [];
		for (let i = 12; i + 8 <= picture.length; i += 8 + picture.readUInt32LE(i + 4) + picture.readUInt32LE(i + 4) % 2) chunks.push(picture.subarray(i, i + 4).toString());
		expect(chunks).toEqual(['VP8 ']);
	});

	test('plants.glb only holds shuffled instances, without any picture', () => {
		const file = readFileSync(`${import.meta.dir}/static/bassin/plants.glb`);
		const text = file.subarray(20, 20 + file.readUInt32LE(12)).toString();
		const scene = JSON.parse(text);
		expect(scene.nodes[0].name).toBe('plants');
		expect(scene.nodes.slice(1).every((node: { extensions?: object }) => 'EXT_mesh_gpu_instancing' in (node.extensions ?? {}))).toBe(true);
		expect(scene.images).toBeUndefined();
		expect(text).not.toMatch(/extras|copyright|generator/i);
	});
});
