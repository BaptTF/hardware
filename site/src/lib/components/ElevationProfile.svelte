<script lang="ts">
	import { decimal, t } from '$lib/stores/language.svelte';
	import lidar from '../../../../projects/niveau-bassin/assets/terrain/lidar.json';
	import { elevations } from '../../../../projects/niveau-bassin/assets/terrain/ign.json';

	let houseMast = $state(2);
	let basinMast = $state(2);

	const TOTAL_DIST = lidar.distance; // meters
	const LAMBDA = 299792458 / 868e6; // ~0.3454 m at 868 MHz

	// Heights in metres above the ground at the house.
	const along = (i: number, count: number) => (i / (count - 1)) * TOTAL_DIST;
	const points = lidar.ground.map((z, i, { length }) => ({ dist: along(i, length), z, top: z + lidar.canopy[i] }));
	const smooth = elevations.map(({ z }, i, { length }) => ({ dist: along(i, length), z: z - elevations[0].z }));

	const zMin = -2;
	const zMax = 38;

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

	const line = (path: { dist: number; z: number }[]) => path.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.dist).toFixed(1)},${yOf(p.z).toFixed(1)}`).join(' ');
	const groundLine = $derived(line(points));
	const groundArea = $derived(`${groundLine} L${W - padR},${H - padB} L${padL},${H - padB} Z`);
	const canopyArea = $derived(`${line(points.map(({ dist, top }) => ({ dist, z: top })))} ${line([...points].reverse()).replace('M', 'L')} Z`);
	const smoothLine = $derived(line(smooth));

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
		for (const p of points.slice(1, -1)) {
			const c = losZ(p.dist) - p.z;
			if (c < minClearance) {
				minClearance = c;
				worstDist = p.dist;
			}
		}
		// Single knife-edge diffraction (ITU-R P.526)
		const v = -minClearance * Math.sqrt((2 * TOTAL_DIST) / (LAMBDA * worstDist * (TOTAL_DIST - worstDist))) - 0.1;
		return {
			minClearance,
			worstDist,
			blocked: minClearance < 0,
			loss: 6.9 + 20 * Math.log10(Math.sqrt(v * v + 1) + v)
		};
	});

	const yTicks = [0, 10, 20, 30];
	const xTicks = [0, 50, 100, 150, 209];
</script>

<div class="profile">
	<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
		<div>
			<h3>{t('Profil du terrain à 868 MHz', 'Terrain profile at 868 MHz')}</h3>
			<p class="meta">
				{t('209 m, cap 73° (ENE). Hauteurs au-dessus du sol de la maison.', '209 m, bearing 73° (ENE). Heights above ground level at the house.')}
			</p>
		</div>
		<span class="status" class:clear={!clearanceStats.blocked} aria-live="polite">
			{#if clearanceStats.blocked}
				{t('Ligne de vue bloquée (', 'Line of sight blocked (')}{decimal(Math.abs(clearanceStats.minClearance), 1)} {t('m vers', 'm at about')} {Math.round(clearanceStats.worstDist)} m) · {t('environ', 'about')} −{Math.round(clearanceStats.loss)} dB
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

			<!-- Grid lines -->
			{#each yTicks as z}
				<line x1={padL} y1={yOf(z)} x2={W - padR} y2={yOf(z)} stroke="var(--dot)" />
				<text x={padL - 8} y={yOf(z) + 3} text-anchor="end" class="font-mono">{z ? `+${z}` : 0} m</text>
			{/each}
			{#each xTicks as d}
				<line x1={xOf(d)} y1={padT} x2={xOf(d)} y2={H - padB} stroke="var(--dot)" />
				<text x={xOf(d)} y={H - padB + 19} text-anchor="middle" class="font-mono">{d} m</text>
			{/each}

			<!-- 1st Fresnel zone -->
			<polygon points={fresnelPolygon} fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-dasharray="3 3" />

			<!-- Trees, then ground, from IGN LiDAR HD -->
			<path d={canopyArea} fill="var(--canopy)" fill-opacity=".34" />
			<path d={groundArea} fill="var(--terrain)" fill-opacity=".15" />
			<path d={groundLine} fill="none" stroke="var(--terrain)" stroke-width="2.2" />
			<path d={smoothLine} fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4" />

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
			<text x={xOf(72)} y={yOf(25)} text-anchor="middle" fill="var(--canopy)" class="note">{t('Bois', 'Woodland')}</text>
			<text x={xOf(points[22].dist)} y={yOf(points[22].z) + 18} text-anchor="middle" class="note">{t('Butte', 'Ridge')}</text>
			<text x={xOf(0) + 6} y={yOf(startZ) - 10} class="endpoint">{t('Maison', 'House')}</text>
			<text x={xOf(TOTAL_DIST) - 6} y={yOf(endZ) - 10} text-anchor="end" class="endpoint">{t('Bassin', 'Pond')}</text>
		</svg>
	</div>

	<div class="legend">
		<span><i class="terrain"></i>{t('Sol, LiDAR HD', 'Ground, LiDAR HD')}</span>
		<span><i class="canopy"></i>{t('Végétation en 2021', 'Vegetation in 2021')}</span>
		<span><i class="smooth"></i>{t('Relief lissé, RGE ALTI', 'Smoothed terrain, RGE ALTI')}</span>
		<span><i class="zone"></i>{t('1re zone de Fresnel (r ≈ 4,2 m)', 'First Fresnel zone (r ≈ 4.2 m)')}</span>
		<span><i></i>{t('Ligne de vue', 'Line of sight')}</span>
	</div>
</div>

<style>
	.profile { --terrain: light-dark(#167955, #7ed6ad); --canopy: light-dark(#7a7415, #c9c163); margin-top: 22px; }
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
	.note { font-weight: 700; }
	.canopy { height: 10px; border: 0; background: color-mix(in srgb, var(--canopy) 40%, transparent); }
	.smooth { border-top: 2px dashed var(--muted); }
	.zone { height: 10px; border: 1px dashed var(--accent); background: var(--tint); }
	@media (width < 760px) { .controls { grid-template-columns: 1fr; } }
</style>
