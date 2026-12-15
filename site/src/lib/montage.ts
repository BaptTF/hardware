import {
	Box3, DirectionalLight, HemisphereLight, Mesh, OrthographicCamera, PCFSoftShadowMap,
	PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Vector3, WebGLRenderer, type Group
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { connections, type Connection, type Finish } from './data/guide';

export type View = 'perspective' | 'top' | 'bottom';
export type Marker = { id: string; x: number; y: number };
export type Assembly = {
	groups: string[];
	target: [number, number, number];
	angle: [number, number, number];
	width: number;
	height?: number;
	labels: [string, number, number, number][];
	lift?: Record<string, number>;
};

function release(group: Group) {
	group.traverse(object => {
		if (object instanceof Mesh) {
			object.geometry.dispose();
			object.material.map?.dispose();
			object.material.dispose();
		}
	});
}

function path(wire: Connection) {
	const pins = [wire.id];
	if (wire.name === 'L/R') pins.push('inmp441_GND');
	if (wire.terminal === 'GPIO21' || wire.terminal === 'GPIO22') pins.push(`bus_${wire.terminal}`);
	if (wire.terminal === 'GND' && !/^(ld2410c|pms5003)_/.test(wire.id)) pins.push('rail_bridge');
	if (['GND', '3V3', '5V'].includes(wire.terminal)) pins.push(`rail_${wire.terminal}`);
	return pins;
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
	const model = typeof asset === 'function' ? asset() : await loadAsset(asset ?? (finished ? '/finition-esp32.glb' : '/montage-esp32.glb?v=2'), signal);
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
	light.castShadow = true;
	light.shadow.mapSize.set(1024, 1024);
	Object.assign(light.shadow.camera, { left: -135, right: 135, top: 135, bottom: -135 });
	light.shadow.camera.updateProjectionMatrix();
	light.shadow.bias = -0.0006;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFSoftShadowMap;
	renderer.shadowMap.autoUpdate = false;
	const floor = new Mesh(new PlaneGeometry(380, 320), new ShadowMaterial({ opacity: 0.09 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	model.traverse(object => {
		if (object instanceof Mesh) {
			object.castShadow = true;
			object.receiveShadow = finished;
		}
	});
	scene.add(model, light, floor, new HemisphereLight(0xffffff, 0xc6d5f0, finished ? 0.65 : 0.85));
	const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 950);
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
	const boxes = new Map(finished ? [] : model.children.map(node => [node.name, new Box3().setFromObject(node, true)] as const));

	function draw() {
		frame = 0;
		renderer.render(scene, camera);
		const markers = anchors.map(({ id, position }) => {
			const point = position.clone();
			if (camera.position.y > 0) {
				if (id === 'esp') point.y = 15;
				if (id === 'sensor' && lastSelection !== 'pms5003') point.y += 2;
			}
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
		camera.right = width * unit;
		camera.left = -camera.right;
		camera.top = height * unit;
		camera.bottom = -camera.top;
		camera.updateProjectionMatrix();
		const pixelRatio = renderer.getPixelRatio();
		if (canvas.width !== Math.floor(width * pixelRatio) || canvas.height !== Math.floor(height * pixelRatio)) {
			renderer.setSize(width, height, false);
		}
		render();
	}

	function view(angle: View) {
		controls.target.copy(center);
		camera.position.copy(center).add(angle === 'perspective' ? perspective : new Vector3(0, angle === 'bottom' ? -500 : 500, 0.01));
		camera.zoom = 1;
		camera.updateProjectionMatrix();
		controls.update();
		render();
	}

	function hasAssembly(config: Assembly) {
		return config.groups.every(name => model.children.some(child => child.name === name));
	}

	function showAssembly(config: Assembly, keepView = false) {
		for (const child of model.children) {
			child.visible = config.groups.includes(child.name);
			child.position.y = config.lift?.[child.name] ?? 0;
		}
		anchors = config.labels.map(([id, x, y, z]) => ({ id, position: new Vector3(x, z, -y) }));
		center.set(...config.target);
		perspective.set(...config.angle);
		frameWidth = config.width;
		frameHeight = config.height ?? config.width * 2 / 3;
		floor.visible = false;
		renderer.shadowMap.needsUpdate = true;
		if (!keepView) view('perspective');
		resize();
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
			anchors = [
				{ id: 'J3 · Micro', position: new Vector3(-32, 15, -14) },
				{ id: 'J8 · PM', position: new Vector3(-32, 15, 4) },
				{ id: 'J9 · 5 V', position: new Vector3(-36, 15, 31) },
				{ id: 'J5–7 · I²C', position: new Vector3(32, 15, -23) },
				{ id: 'J4 · Radar', position: new Vector3(29, 15, 25) }
			];
		} else if (id === 'ferme') {
			anchors = [
				{ id: 'bh1750', position: new Vector3(38, 41, -26) },
				{ id: 'inmp441', position: new Vector3(-42, 41, -26) },
				{ id: '5 V · J9', position: new Vector3(-37, 13, 66) }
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
				{ id: 'sensor', position: model.getObjectByName(`${wire.id}Start`)!.position },
				{ id: 'esp', position: model.getObjectByName(end)!.position }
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
	return { display, showFinish, hasAssembly, showAssembly, view, zoom };
}
