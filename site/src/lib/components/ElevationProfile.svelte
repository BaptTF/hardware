<script lang="ts">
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

	const W = 800;
	const H = 310;
	const padL = 52;
	const padR = 24;
	const padT = 22;
	const padB = 38;
	const plotW = W - padL - padR;
	const plotH = H - padT - padB;

	const xOf = (d: number) => padL + (d / TOTAL_DIST) * plotW;
	const yOf = (z: number) => padT + ((zMax - z) / (zMax - zMin)) * plotH;

	const ignLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.dist).toFixed(1)},${yOf(p.z).toFixed(1)}`).join(' ');
	const ignArea = `${ignLine} L${xOf(TOTAL_DIST).toFixed(1)},${yOf(zMin).toFixed(1)} L${xOf(0).toFixed(1)},${yOf(zMin).toFixed(1)} Z`;
	const omLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.dist).toFixed(1)},${yOf(p.om).toFixed(1)}`).join(' ');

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

<div class="rounded-xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
	<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
		<div>
			<h3 class="text-sm font-semibold text-stone-900 dark:text-slate-100">
				Profil altimétrique IGN RGE ALTI & simulateur de mât (868 MHz)
			</h3>
			<p class="text-xs text-stone-500 dark:text-slate-400">
				Maison 709,7 m → Bassin 736,5 m · 209 m, cap 73° (ENE), pente moyenne 7,3°.
			</p>
		</div>
		<span
			class="rounded-full border px-2.5 py-1 text-xs font-medium {clearanceStats.blocked
				? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
				: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'}"
		>
			{#if clearanceStats.blocked}
				LOS bloquée par le relief ({Math.abs(clearanceStats.minClearance).toFixed(1)} m vers {Math.round(clearanceStats.worstDist)} m)
			{:else}
				LOS dégagée (+{clearanceStats.minClearance.toFixed(1)} m au point critique)
			{/if}
		</span>
	</div>

	<div class="mb-4 grid gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
		<label class="flex flex-col gap-1 text-xs">
			<div class="flex justify-between font-medium">
				<span>Hauteur antenne maison (récepteur)</span>
				<span class="font-mono text-sky-600 dark:text-sky-400">{houseMast.toFixed(1)} m</span>
			</div>
			<input
				type="range"
				min="1"
				max="8"
				step="0.5"
				bind:value={houseMast}
				class="accent-sky-500"
			/>
		</label>
		<label class="flex flex-col gap-1 text-xs">
			<div class="flex justify-between font-medium">
				<span>Hauteur antenne bassin (émetteur)</span>
				<span class="font-mono text-sky-600 dark:text-sky-400">{basinMast.toFixed(1)} m</span>
			</div>
			<input
				type="range"
				min="1"
				max="8"
				step="0.5"
				bind:value={basinMast}
				class="accent-sky-500"
			/>
		</label>
	</div>

	<div class="overflow-x-auto">
		<svg viewBox="0 0 {W} {H}" class="w-full min-w-[580px] select-none" role="img" aria-label="Profil altimétrique entre la maison et le bassin">
			<rect x="0" y="0" width={W} height={H} rx="10" class="fill-slate-950" />

			<!-- Wooded zone shading (0 - 95 m) -->
			<rect
				x={xOf(0)}
				y={padT}
				width={xOf(95) - xOf(0)}
				height={plotH}
				class="fill-emerald-500/8"
			/>
			<text x={(xOf(0) + xOf(95)) / 2} y={padT + 14} text-anchor="middle" class="fill-emerald-400/80 text-[10px]">
				Bande boisée dense (~80–100 m)
			</text>

			<!-- Grid lines -->
			{#each yTicks as z}
				<line x1={padL} y1={yOf(z)} x2={W - padR} y2={yOf(z)} class="stroke-slate-800 stroke-[1]" />
				<text x={padL - 8} y={yOf(z) + 3} text-anchor="end" class="fill-slate-400 font-mono text-[10px]">{z} m</text>
			{/each}
			{#each xTicks as d}
				<line x1={xOf(d)} y1={padT} x2={xOf(d)} y2={H - padB} class="stroke-slate-800/70 stroke-[1]" />
				<text x={xOf(d)} y={H - padB + 16} text-anchor="middle" class="fill-slate-400 font-mono text-[10px]">{d} m</text>
			{/each}

			<!-- 1st Fresnel zone -->
			<polygon points={fresnelPolygon} class="fill-sky-400/15 stroke-sky-400/35 stroke-[1]" stroke-dasharray="3 3" />

			<!-- Open-Meteo coarse elevation -->
			<path d={omLine} class="fill-none stroke-slate-500 stroke-[1.2]" stroke-dasharray="4 4" />

			<!-- IGN RGE ALTI terrain -->
			<path d={ignArea} class="fill-emerald-900/45" />
			<path d={ignLine} class="fill-none stroke-emerald-400 stroke-[2.2]" />

			<!-- Antenna masts -->
			<line x1={xOf(0)} y1={yOf(points[0].z)} x2={xOf(0)} y2={yOf(startZ)} class="stroke-amber-400 stroke-[2.5]" />
			<line x1={xOf(TOTAL_DIST)} y1={yOf(points[points.length - 1].z)} x2={xOf(TOTAL_DIST)} y2={yOf(endZ)} class="stroke-amber-400 stroke-[2.5]" />

			<!-- Line of Sight -->
			<line
				x1={xOf(0)}
				y1={yOf(startZ)}
				x2={xOf(TOTAL_DIST)}
				y2={yOf(endZ)}
				class="{clearanceStats.blocked ? 'stroke-amber-400' : 'stroke-sky-400'} stroke-[2]"
			/>
			<circle cx={xOf(0)} cy={yOf(startZ)} r="4" class="fill-amber-400" />
			<circle cx={xOf(TOTAL_DIST)} cy={yOf(endZ)} r="4" class="fill-amber-400" />

			<!-- Labels -->
			<text x={xOf(0) + 6} y={yOf(startZ) - 6} class="fill-amber-300 text-[10px] font-semibold">Maison</text>
			<text x={xOf(TOTAL_DIST) - 6} y={yOf(endZ) - 8} text-anchor="end" class="fill-amber-300 text-[10px] font-semibold">Bassin</text>
		</svg>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-500 dark:text-slate-400">
		<span class="flex items-center gap-1.5"><span class="inline-block h-2 w-4 rounded-sm bg-emerald-400"></span> Relief IGN RGE ALTI</span>
		<span class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-4 border-t border-dashed border-slate-400"></span> Open-Meteo (~90 m)</span>
		<span class="flex items-center gap-1.5"><span class="inline-block h-2 w-4 rounded-sm bg-sky-400/30 border border-sky-400/50"></span> 1re zone de Fresnel (868 MHz, r ≈ 4,2 m)</span>
		<span class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-4 bg-amber-400"></span> Ligne de vue (LOS)</span>
	</div>
</div>
