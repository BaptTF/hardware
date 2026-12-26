import {
	Box3, DirectionalLight, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera,
	PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Vector3, WebGLRenderer, type Group
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { version } from '$app/environment';
import type { Finish } from './data/guide';
import { connections, path, type Connection } from './data/wiring';

export type View = 'perspective' | 'top' | 'bottom' | 'inside';
export type Marker = { id: string; x: number; y: number };
export type Assembly = {
	groups: string[];
	target: [number, number, number];
	angle: [number, number, number];
	width: number;
	height?: number;
	labels: [string, number, number, number][];
	lift?: Record<string, number>;
	fov?: number;
};

function release(group: Group) {
	group.traverse(object => {
		if (object instanceof Mesh) {
			object.geometry.dispose();
			if (object instanceof InstancedMesh) object.dispose();
			object.material.map?.dispose();
			object.material.dispose();
		}
	});
}

async function loadAsset(url: string, signal: AbortSignal) {
	const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
		import('three/addons/loaders/GLTFLoader.js'),
		import('three/addons/libs/meshopt_decoder.module.js')
	]);
	signal.throwIfAborted();
	const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
	return (await loader.loadAsync(url)).scene;
}

export async function loadMontage(canvas: HTMLCanvasElement, onProject: (markers: Marker[]) => void, signal: AbortSignal, finished: boolean, asset?: string | (() => Group)) {
	const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
	if (!context) throw new Error('WebGL 2');
	const url = `${finished ? '/finition-esp32.glb' : '/montage-esp32.glb'}?v=${version}`;
	const model = typeof asset === 'function' ? asset() : await loadAsset(asset ?? url, signal);
	if (signal.aborted) {
		release(model);
		return;
	}

	const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	const scene = new Scene();
	const environment = new RoomEnvironment();
	const pmrem = new PMREMGenerator(renderer);
	const lighting = pmrem.fromScene(environment, 0.04);
	pmrem.dispose();
	environment.dispose();
	scene.environment = lighting.texture;
	scene.environmentIntensity = finished ? 0.46 : 0.65;
	const light = new DirectionalLight(0xfff8ec, finished ? 0.92 : 1.25);
	light.position.set(-60, 220, finished ? 85 : -65);
	const indoors = light.position.clone();
	light.castShadow = true;
	light.shadow.mapSize.set(1024, 1024);
	light.shadow.camera.far = 900;
	function shade(reach: number) {
		Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
		light.shadow.camera.updateProjectionMatrix();
	}
	shade(135);
	light.shadow.bias = -0.0006;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFSoftShadowMap;
	renderer.shadowMap.autoUpdate = false;
	const floor = new Mesh(new PlaneGeometry(380, 320), new ShadowMaterial({ opacity: 0.09 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	model.traverse(object => {
		if (object instanceof Mesh) {
			object.castShadow = !object.material.transparent;
			object.receiveShadow = finished;
		}
	});
	scene.add(model, light, floor, new HemisphereLight(0xffffff, 0xc6d5f0, finished ? 0.65 : 0.85));
	const flat = new OrthographicCamera(-1, 1, 1, -1, 1, 950);
	// Outdoor scenes are seen as if standing next to the pond.
	const lens = new PerspectiveCamera(32, 1.5, 4, 3200);
	let camera: OrthographicCamera | PerspectiveCamera = flat;
	let reach = 0;
	camera.position.set(0, 350, 165);
	const controls = new OrbitControls(camera, canvas);
	controls.minZoom = 0.65;
	controls.maxZoom = 5;
	controls.zoomToCursor = true;
	controls.rotateSpeed = 0.6;
	const center = new Vector3();
	const perspective = new Vector3(0, 350, 165);
	let frameWidth = 0;
	let frameHeight = 0;
	let anchors: { id: string; position: Vector3 }[] = [];
	let frame = 0;
	let lastSelection: string | null = null;
	let gauge = false;
	let fov = 32;
	const boxes = new Map(finished ? [] : model.children.map(node => [node.name, new Box3().setFromObject(node, true)] as const));

	function draw() {
		frame = 0;
		renderer.render(scene, camera);
		const markers = anchors.map(({ id, position }) => {
			const point = position.clone();
			point.project(camera);
			return { id, x: (point.x + 1) * 50, y: (1 - point.y) * 50 };
		});
		onProject(markers);
	}

	function render() {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	function resize() {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		const unit = Math.max(frameWidth / width, frameHeight / height) / 2;
		flat.right = width * unit;
		flat.left = -flat.right;
		flat.top = height * unit;
		flat.bottom = -flat.top;
		lens.aspect = width / height;
		if (camera === lens) {
			// Keep the framing when the stage changes shape.
			const next = height * unit / Math.tan(lens.fov * Math.PI / 360);
			if (lens.fov !== fov) reach = 0;
			else if (reach) camera.position.sub(controls.target).multiplyScalar(next / reach).add(controls.target);
			if (lens.fov === fov) reach = next;
		}
		camera.updateProjectionMatrix();
		const pixelRatio = renderer.getPixelRatio();
		if (canvas.width !== Math.floor(width * pixelRatio) || canvas.height !== Math.floor(height * pixelRatio)) {
			renderer.setSize(width, height, false);
		}
		render();
	}

	function view(angle: View) {
		if (angle === 'inside') {
			// Standing in the empty pond, facing the valve-side wall.
			lens.fov = 62;
			reach = 0;
			camera.position.set(108, 98, 26);
			controls.target.set(-118, 60, -14);
			camera.updateProjectionMatrix();
			controls.update();
			return render();
		}
		if (camera === lens && lens.fov !== fov) {
			lens.fov = fov;
			reach = 0;
			resize();
		}
		controls.target.copy(center);
		const offset = angle === 'perspective' ? perspective.clone() : new Vector3(0, angle === 'bottom' ? -500 : 500, 0.01);
		if (camera === lens) offset.setLength(reach || 1);
		camera.position.copy(center).add(offset);
		camera.zoom = 1;
		camera.updateProjectionMatrix();
		controls.update();
		render();
	}

	function hasAssembly(config: Assembly) {
		return config.groups.every(name => model.children.some(child => child.name === name));
	}

	async function attach(url: string, density = 1) {
		const extra = await loadAsset(url, signal);
		if (signal.aborted) return release(extra);
		for (const child of [...extra.children]) {
			child.traverse(object => {
				if (object instanceof InstancedMesh) {
					// Instances are shuffled: a part of them still covers the ground evenly.
					object.count = Math.ceil(object.count * density);
					return;
				}
				if (!(object instanceof Mesh) || !(object.material instanceof MeshBasicMaterial)) return;
				if (object.material.map) object.material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
				// The scan carries its own daylight: only the fence and the station add their shadows.
				const shadow = new Mesh(object.geometry, new ShadowMaterial({ opacity: 0.26 }));
				shadow.receiveShadow = true;
				shadow.renderOrder = 1;
				object.add(shadow);
			});
			model.add(child);
		}
	}

	// Lowers the water below the overflow. The 69 cm gauge only fits a full pond.
	function setWater(drop: number) {
		for (const child of model.children) {
			if (child.name === 'summer') child.position.y = -drop;
			if (child.name === 'column') child.visible = gauge && drop < 1;
		}
		render();
	}

	function showAssembly(config: Assembly, keepView = false) {
		for (const child of model.children) {
			child.visible = config.groups.includes(child.name);
			child.position.y = config.lift?.[child.name] ?? 0;
		}
		gauge = config.groups.includes('column');
		anchors = config.labels.map(([id, x, y, z]) => ({ id, position: new Vector3(x, z, -y) }));
		center.set(...config.target);
		perspective.set(...config.angle);
		frameWidth = config.width;
		frameHeight = config.height ?? config.width * 2 / 3;
		floor.visible = false;
		const outdoors = config.groups.includes('land') || config.groups.includes('scan');
		camera = outdoors ? lens : flat;
		lens.fov = fov = config.fov ?? 32;
		controls.object = camera;
		controls.maxPolarAngle = outdoors ? Math.PI * 0.49 : Math.PI;
		controls.minDistance = 12;
		controls.maxDistance = 1400;
		reach = 0;
		// True south of the surveyed pond, with a midday sun.
		if (outdoors) light.position.set(-265, 380, 299);
		else light.position.copy(indoors);
		shade(outdoors ? 300 : 135);
		light.shadow.mapSize.setScalar(outdoors ? 2048 : 1024);
		light.shadow.map?.dispose();
		light.shadow.map = null;
		renderer.shadowMap.needsUpdate = true;
		resize();
		if (!keepView) view('perspective');
	}

	function showFinish(id: Finish['id'], includePms: boolean) {
		const exploded = id === 'eclate';
		const pcb = id === 'pcb' || id === 'equipe';
		const offset = new Vector3(4, 52, -25);
		anchors = [];
		for (const child of model.children) {
			if (child.name.endsWith('Label')) {
				const part = child.name.slice(0, -5);
				if (!pcb && id !== 'ferme' && (includePms || part !== 'pms5003')) {
					const position = child.position.clone();
					if (exploded) position.add(offset);
					anchors.push({ id: part, position });
				}
				continue;
			}
			child.position.set(0, 0, 0);
			if (pcb) {
				child.visible = child.name === 'carrier' || (id === 'equipe' && ['components', 'esp32'].includes(child.name));
			} else if (child.name === 'base') {
				child.visible = id !== 'soude';
			} else if (child.name === 'lid') {
				child.visible = exploded || id === 'ferme';
				if (exploded) child.position.set(8, 110, -52);
			} else {
				child.visible = includePms || !['harness', 'pms5003'].includes(child.name);
				if (exploded) child.position.copy(offset);
			}
		}
		if (pcb) {
			const y = id === 'pcb' ? 8.6 : 16;
			anchors = [
				{ id: 'J3 · INMP441', position: new Vector3(-31.75, y, -8) },
				{ id: 'J8 · PM', position: new Vector3(-33, y, 9) },
				{ id: 'J9 · 5 V', position: new Vector3(-35.75, y, 26) },
				{ id: 'J5–7 · I²C', position: new Vector3(31.75, y, -5.5) },
				{ id: 'J4 · Radar', position: new Vector3(29, y, 18) }
			];
		} else if (id === 'ferme') {
			anchors = [
				{ id: 'bh1750', position: new Vector3(38, 40.2, -41.55) },
				{ id: 'inmp441', position: new Vector3(-42, 40.2, -42) },
				{ id: '5 V · J9', position: new Vector3(-37, 14, 64) }
			];
		}
		renderer.shadowMap.needsUpdate = true;
		floor.visible = !exploded;
		if (lastSelection === id) {
			render();
			return;
		}
		lastSelection = id;
		if (pcb) {
			center.set(0, 14, 4);
			perspective.set(55, 360, 170);
			frameWidth = 124;
			frameHeight = id === 'pcb' ? 76 : 98;
		} else if (exploded) {
			center.set(4, 76, -26);
			perspective.set(110, 140, 244);
			frameWidth = 284;
			frameHeight = 275;
		} else {
			center.set(0, 18, 0);
			perspective.set(66, id === 'ferme' ? 209 : 382, 244);
			frameWidth = 253;
			frameHeight = 184;
		}
		view(id === 'pcb' ? 'top' : 'perspective');
		resize();
	}

	function display(ids: string[], selected: string | null, wire?: Connection) {
		const modules = selected ? [selected] : ids;
		const lines = wire ? [wire] : modules.flatMap(id => connections(id).filter(pin => pin.color));
		const visible = new Set(['esp32', 'breadboard', 'capacitor', ...modules, ...lines.flatMap(path)]);
		if (!selected) for (const id of ['rail_3V3', 'rail_5V', 'rail_GND', 'rail_bridge']) visible.add(id);
		const bounds = new Box3();
		for (const child of model.children) {
			child.visible = visible.has(child.name);
			if (child.visible) bounds.union(boxes.get(child.name)!);
		}
		if (wire) {
			const route = path(wire);
			const end = route.length === 1 ? `${wire.id}End` : `${route.at(-1)}Start`;
			anchors = [
				{ id: 'sensor', position: model.getObjectByName(`${wire.id}Start`)!.getWorldPosition(new Vector3()) },
				{ id: 'esp', position: model.getObjectByName(end)!.getWorldPosition(new Vector3()) }
			];
		} else {
			const ids = [...modules, 'esp32'];
			if (!selected) ids.push('board');
			anchors = ids.map(id => ({ id, position: model.getObjectByName(`${id}Label`)!.position }));
		}
		renderer.shadowMap.needsUpdate = true;
		const size = bounds.getSize(new Vector3());
		const previous = center.clone();
		bounds.getCenter(center);
		frameWidth = size.x + 28;
		frameHeight = size.z + 32;
		const delta = center.clone().sub(previous);
		camera.position.add(delta);
		controls.target.add(delta);
		if (lastSelection !== selected) view('perspective');
		else controls.update();
		lastSelection = selected;
		resize();
	}

	function zoom(factor: number) {
		if (camera === lens) {
			const offset = camera.position.clone().sub(controls.target);
			offset.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() / factor)));
			camera.position.copy(controls.target).add(offset);
			controls.update();
			return render();
		}
		camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, camera.zoom * factor));
		camera.updateProjectionMatrix();
		render();
	}

	const observer = new ResizeObserver(resize);
	observer.observe(canvas);
	controls.addEventListener('change', render);
	signal.addEventListener('abort', () => {
		observer.disconnect();
		cancelAnimationFrame(frame);
		controls.dispose();
		release(model);
		floor.material.dispose();
		floor.geometry.dispose();
		light.shadow.dispose();
		lighting.dispose();
		renderer.dispose();
	}, { once: true });
	return { display, showFinish, hasAssembly, showAssembly, attach, setWater, view, zoom };
}
