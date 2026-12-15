<script lang="ts">
	import { decimal, t } from '$lib/stores/language.svelte';
	import ignData from '../../../../projects/niveau-bassin/assets/terrain/ign.json';
	import openMeteoData from '../../../../projects/niveau-bassin/assets/terrain/open-meteo.json';

	let houseMast = $state(2);
	let basinMast = $state(2);

	const TOTAL_DIST = 209; // meters
	const LAMBDA = 299792458 / 868e6; // ~0.3454 m at 868 MHz

	const points = ignData.elevations.map((pt, i, arr) => ({
		dist: (i / (arr.length - 1)) * TOTAL_DIST,
		z: pt.z,
		om: openMeteoData.elevation[i] ?? pt.z
	}));

	const zMin = 706;
	const zMax = 748;

	let width = $state(800);
	const W = $derived(Math.max(300, Math.min(800, width)));
	const H = $derived(W < 500 ? 240 : 310);
	const padL = 52;
	const padR = 24;
	const padT = 22;
	const padB = 38;
	const plotW = $derived(W - padL - padR);
	const plotH = $derived(H - padT - padB);

	const xOf = (d: number) => padL + (d / TOTAL_DIST) * plotW;
	const yOf = (z: number) => padT + ((zMax - z) / (zMax - zMin)) * plotH;

	const line = (key: 'z' | 'om') => points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.dist).toFixed(1)},${yOf(p[key]).toFixed(1)}`).join(' ');
	const ignLine = $derived(line('z'));
	const ignArea = $derived(`${ignLine} L${W - padR},${H - padB} L${padL},${H - padB} Z`);
	const omLine = $derived(line('om'));

	const startZ = $derived(points[0].z + houseMast);
	const endZ = $derived(points[points.length - 1].z + basinMast);

	const losZ = (d: number) => startZ + (d / TOTAL_DIST) * (endZ - startZ);
	const fresnelR = (d: number) => {
		const d1 = d;
		const d2 = TOTAL_DIST - d;
		if (d1 <= 0 || d2 <= 0) return 0;
		return Math.sqrt((LAMBDA * d1 * d2) / TOTAL_DIST);
	};

	const fresnelPolygon = $derived.by(() => {
		const upper: string[] = [];
		const lower: string[] = [];
		for (let i = 0; i <= 40; i++) {
			const d = (i / 40) * TOTAL_DIST;
			const z = losZ(d);
			const r = fresnelR(d);
			upper.push(`${xOf(d).toFixed(1)},${yOf(z + r).toFixed(1)}`);
			lower.unshift(`${xOf(d).toFixed(1)},${yOf(z - r).toFixed(1)}`);
		}
		return [...upper, ...lower].join(' ');
	});

	const clearanceStats = $derived.by(() => {
		let minClearance = Infinity;
		let worstDist = 0;
		for (const p of points) {
			const c = losZ(p.dist) - p.z;
			if (c < minClearance) {
				minClearance = c;
				worstDist = p.dist;
			}
		}
		return {
			minClearance,
			worstDist,
			blocked: minClearance < 0
		};
	});

	const yTicks = [710, 720, 730, 740];
	const xTicks = [0, 50, 100, 150, 209];
</script>

<div class="profile">
	<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
		<div>
			<h3>{t('Profil du terrain à 868 MHz', 'Terrain profile at 868 MHz')}</h3>
			<p class="meta">
				{t('Maison 709,7 m → Bassin 736,5 m · 209 m, cap 73° (ENE), pente moyenne 7,3°.', 'House 709.7 m → Pond 736.5 m · 209 m, bearing 73° (ENE), average slope 7.3°.')}
			</p>
		</div>
		<span class="status" class:clear={!clearanceStats.blocked} aria-live="polite">
			{#if clearanceStats.blocked}
				{t('Ligne de vue bloquée (', 'Line of sight blocked (')}{decimal(Math.abs(clearanceStats.minClearance), 1)} {t('m vers', 'm at about')} {Math.round(clearanceStats.worstDist)} m)
			{:else}
				{t('Ligne de vue dégagée (+', 'Clear line of sight (+')}{decimal(clearanceStats.minClearance, 1)} {t('m au point critique)', 'm at the critical point)')}
			{/if}
		</span>
	</div>

	<div class="controls">
		<label>
			<span>{t('Hauteur de l’antenne · Maison', 'Antenna height · House')} <b>{decimal(houseMast, 1)} m</b></span>
			<input type="range" min="1" max="8" step="0.5" bind:value={houseMast} />
		</label>
		<label>
			<span>{t('Hauteur de l’antenne · Bassin', 'Antenna height · Pond')} <b>{decimal(basinMast, 1)} m</b></span>
			<input type="range" min="1" max="8" step="0.5" bind:value={basinMast} />
		</label>
	</div>

	<div bind:clientWidth={width}>
		<svg viewBox="0 0 {W} {H}" class="w-full select-none" role="img" aria-label={t('Profil altimétrique entre la maison et le bassin', 'Elevation profile between the house and the pond')}>
			<rect x="0" y="0" width={W} height={H} rx="10" fill="var(--subtle)" />

			<!-- Wooded zone shading (0 - 95 m) -->
			<rect
				x={xOf(0)}
				y={padT}
				width={xOf(95) - xOf(0)}
				height={plotH}
				fill="var(--terrain)" fill-opacity=".07"
			/>
			<text x={(xOf(0) + xOf(95)) / 2} y={padT + 14} text-anchor="middle" fill="var(--terrain)">
				{W < 540 ? t('Zone boisée', 'Woodland') : t('Bande boisée dense (~80–100 m)', 'Dense woodland (~80–100 m)')}
			</text>

			<!-- Grid lines -->
			{#each yTicks as z}
				<line x1={padL} y1={yOf(z)} x2={W - padR} y2={yOf(z)} stroke="var(--dot)" />
				<text x={padL - 8} y={yOf(z) + 3} text-anchor="end" class="font-mono">{z} m</text>
			{/each}
			{#each xTicks as d}
				<line x1={xOf(d)} y1={padT} x2={xOf(d)} y2={H - padB} stroke="var(--dot)" />
				<text x={xOf(d)} y={H - padB + 19} text-anchor="middle" class="font-mono">{d} m</text>
			{/each}

			<!-- 1st Fresnel zone -->
			<polygon points={fresnelPolygon} fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-dasharray="3 3" />

			<!-- Open-Meteo coarse elevation -->
			<path d={omLine} fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4" />

			<!-- IGN RGE ALTI terrain -->
			<path d={ignArea} fill="var(--terrain)" fill-opacity=".15" />
			<path d={ignLine} fill="none" stroke="var(--terrain)" stroke-width="2.2" />

			<!-- Antenna masts -->
			<line x1={xOf(0)} y1={yOf(points[0].z)} x2={xOf(0)} y2={yOf(startZ)} stroke="var(--ink)" stroke-width="2.5" />
			<line x1={xOf(TOTAL_DIST)} y1={yOf(points[points.length - 1].z)} x2={xOf(TOTAL_DIST)} y2={yOf(endZ)} stroke="var(--ink)" stroke-width="2.5" />

			<!-- Line of Sight -->
			<line
				x1={xOf(0)}
				y1={yOf(startZ)}
				x2={xOf(TOTAL_DIST)}
				y2={yOf(endZ)}
				stroke="var(--accent-text)" stroke-width="2.5"
			/>
			<circle cx={xOf(0)} cy={yOf(startZ)} r="4" fill="var(--accent-text)" />
			<circle cx={xOf(TOTAL_DIST)} cy={yOf(endZ)} r="4" fill="var(--accent-text)" />

			<!-- Labels -->
			<text x={xOf(0) + 6} y={yOf(startZ) - 10} class="endpoint">{t('Maison', 'House')}</text>
			<text x={xOf(TOTAL_DIST) - 6} y={yOf(endZ) - 10} text-anchor="end" class="endpoint">{t('Bassin', 'Pond')}</text>
		</svg>
	</div>

	<div class="legend">
		<span><i class="terrain"></i>{t('Relief IGN RGE ALTI', 'IGN RGE ALTI terrain')}</span>
		<span><i class="meteo"></i>Open-Meteo (~90 m)</span>
		<span><i class="zone"></i>{t('1re zone de Fresnel (r ≈ 4,2 m)', 'First Fresnel zone (r ≈ 4.2 m)')}</span>
		<span><i></i>{t('Ligne de vue', 'Line of sight')}</span>
	</div>
</div>

<style>
	.profile { --terrain: light-dark(#167955, #7ed6ad); margin-top: 22px; }
	.status { padding: 6px 10px; border-radius: 8px; background: var(--tint); color: var(--accent-text); font-size: 13px; font-weight: 750; }
	.clear { color: var(--terrain); background: color-mix(in srgb, var(--terrain) 9%, var(--surface)); }
	.controls { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 32px; margin-block: 20px; }
	.controls label { flex-direction: column; gap: 4px; font-size: 14px; font-weight: 700; }
	label span { width: 100%; display: flex; justify-content: space-between; gap: 8px; }
	b { font-family: var(--font-mono); white-space: nowrap; color: var(--accent-text); }
	input { width: 100%; height: 24px; accent-color: var(--accent); }
	svg { font-size: 12px; fill: var(--body); }
	.endpoint { fill: var(--ink); font-weight: 800; paint-order: stroke; stroke: var(--subtle); stroke-width: 3px; }
	.legend, .legend span { display: flex; align-items: center; gap: 7px; }
	.legend { margin-top: 12px; gap: 7px 20px; flex-wrap: wrap; font-size: 13px; }
	i { width: 18px; border-top: 3px solid var(--accent-text); }
	.terrain { border-color: var(--terrain); }
	.meteo { border-top: 2px dashed var(--muted); }
	.zone { height: 10px; border: 1px dashed var(--accent); background: var(--tint); }
	@media (width < 760px) { .controls { grid-template-columns: 1fr; } }
</style>
