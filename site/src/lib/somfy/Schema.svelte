<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { USB_EN_HAUT, CC1101, COULEURS, WT32, pinId, type Extremite, type Fil, type Rangee } from './montage';
	import { filId } from './implantation';

	interface Props {
		fils: Fil[];
		titre: string;
		selection?: Fil;
	}

	let { fils, titre, selection }: Props = $props();

	const PAS = 38;
	const X0 = 285;
	const Y: Record<Rangee, number> = { haut: 168, bas: 262 };
	const xWt = (i: number) => X0 + i * PAS;
	/** CC1101 vu côté composants, connecteur à droite : impairs côté bord (colonne de droite), 1 en bas. */
	const posCc = (n: number) => ({ x: n % 2 ? 258 : 236, y: 438 - Math.ceil(n / 2) * 26 });
	const xAd = (k: number) => 52 + k * 34;

	function pos(e: Extremite) {
		if (e.cote === 'wt32') return { x: xWt(e.i), y: Y[e.rangee] };
		if (e.cote === 'cc1101') return posCc(e.n);
		return { x: xAd(USB_EN_HAUT.indexOf(e.broche)), y: 96 };
	}

	function chemin(f: Fil) {
		const a = pos(f.de);
		const b = pos(f.a);
		if (f.de.cote === 'wt32' && f.a.cote === 'wt32') return `M ${a.x} ${a.y} C ${a.x} ${a.y + 34}, ${b.x} ${b.y + 34}, ${b.x} ${b.y}`;
		if (f.de.cote === 'adaptateur' && f.a.cote === 'wt32' && f.a.rangee === 'bas')
			return `M ${a.x} ${a.y} C ${a.x} ${a.y + 230}, ${b.x} ${b.y + 70}, ${b.x} ${b.y}`;
		if (f.de.cote === 'adaptateur') {
			const y = f.de.broche === '5V' ? 109 : 120;
			return `M${a.x} ${a.y} Q${a.x} ${y} ${a.x + 22} ${y} H${b.x - 20} Q${b.x} ${y} ${b.x} ${y + 20} V${b.y}`;
		}
		// Les fils des broches paires passent entre les broches impaires, côté bord.
		const depart = f.de.cote === 'cc1101' && f.de.n % 2 === 0 ? `M ${a.x} ${a.y} L ${a.x + 11} ${a.y - 13} L ${a.x + 36} ${a.y - 13}` : `M ${a.x} ${a.y} L ${a.x + 36} ${a.y}`;
		const y0 = f.de.cote === 'cc1101' && f.de.n % 2 === 0 ? a.y - 13 : a.y;
		// Faire passer le 3V3 autour de la carte, sans masquer les autres broches.
		if (f.a.cote === 'wt32' && f.a.rangee === 'haut') {
			return `M${a.x} ${a.y} H230 Q218 412 218 400 V143 Q218 131 230 131 H${b.x - 14} Q${b.x} 131 ${b.x} 145 V${b.y}`;
		}
		return `${depart} C ${a.x + 110} ${y0}, ${b.x} ${b.y + 90}, ${b.x} ${b.y}`;
	}

	const utilise = (e: Extremite) => fils.find((f) => pinId(f.de) === pinId(e) || pinId(f.a) === pinId(e));
	const avecCc = $derived(fils.some((f) => f.de.cote === 'cc1101'));
	const avecAd = $derived(fils.some((f) => f.de.cote === 'adaptateur'));
	const haut = $derived(avecAd ? 0 : 110);
	const bas = $derived(avecCc ? 460 : 340);
</script>

<svg viewBox={`0 ${haut} 860 ${bas - haut}`} class="h-auto w-full font-mono" role="img" aria-label={titre}>
	<title>{titre}</title>

	<rect x="250" y="140" width="550" height="150" rx="6" fill="#1c1917" />
	<rect x="770" y="170" width="70" height="90" rx="3" fill="#a8a29e" stroke="#57534e" />
	<text x="805" y="220" text-anchor="middle" class="fill-stone-700 text-[10px]">RJ45</text>
	<text x="510" y="220" text-anchor="middle" fill="#d6d3d1" font-size="14">{t('WT32-ETH01 · vue de dessous', 'WT32-ETH01 · underside')}</text>
	{#if avecAd}
		<rect x="99" y="3" width="42" height="24" rx="2" fill="#d6d3d1" />
		<rect x="36" y="24" width="168" height="79" rx="5" fill="#292524" />
	{/if}
	{#if avecCc}
		<rect x="40" y="320" width="230" height="128" rx="5" fill="#11534c" />
		<rect x="18" y="372" width="26" height="24" rx="2" fill="#ca8a04" />
	{/if}
	{#each fils as f (filId(f))}
		<g data-wire={filId(f)} opacity={selection && f !== selection ? .1 : 1} fill="none" stroke-linecap="round" stroke-linejoin="round">
			<path d={chemin(f)} stroke={f.couleur === 'blanc' ? '#78716c' : '#fafaf9'} stroke-width={f === selection ? 8 : 5} />
			<path d={chemin(f)} stroke={COULEURS[f.couleur]} stroke-width={f === selection ? 5 : 3} />
		</g>
	{/each}

	{#each ['haut', 'bas'] as const as r (r)}
		{#each WT32[r] as b, i (i)}
			{@const f = utilise({ cote: 'wt32', rangee: r, i })}
			<circle cx={xWt(i)} cy={Y[r]} r="6" fill={f ? COULEURS[f.couleur] : '#57534e'} stroke={f ? '#fafaf9' : '#78716c'} stroke-width="1.5" />
			<text x={xWt(i)} y={r === 'haut' ? Y[r] + 24 : Y[r] - 14} text-anchor="middle" font-size={f ? 13 : 10} class={f ? 'fill-white font-bold' : 'fill-stone-400'}>{b.nom}</text>
		{/each}
	{/each}

	{#if avecAd}
		<text x="120" y="46" text-anchor="middle" fill="#f5f5f4" font-size="13">{t('CH340G · S1 sur 3V3', 'CH340G · S1 on 3V3')}</text>
		{#each USB_EN_HAUT as b, k (b)}
			{@const f = utilise({ cote: 'adaptateur', broche: b })}
			<circle cx={xAd(k)} cy="96" r="6" fill={f ? COULEURS[f.couleur] : '#57534e'} stroke={f?.couleur === 'blanc' ? '#78716c' : '#fafaf9'} stroke-width="1.5" />
			<text x={xAd(k)} y="72" text-anchor="middle" font-size="12" class={f ? 'fill-white font-semibold' : 'fill-stone-400'}>{b}</text>
		{/each}
	{/if}

	{#if avecCc}
		<g text-anchor="middle" fill="#fff">
			<text x="133" y="368" font-size="15" font-weight="bold">CC1101 433 MHz</text>
			<text x="133" y="389" font-size="12">{t('Côté composants', 'Component side')}</text>
			<text x="128" y="407" font-size="10.5">{t('1 carrée · impairs au bord', 'Pin 1 square · odd at edge')}</text>
		</g>
		{#each CC1101 as b (b.n)}
			{@const p = posCc(b.n)}
			{@const f = utilise({ cote: 'cc1101', n: b.n })}
			{#if b.n === 1}
				<rect x={p.x - 7} y={p.y - 7} width="14" height="14" fill={f ? COULEURS[f.couleur] : '#93c5fd'} stroke="#fafaf9" stroke-width="1.5" />
			{:else}
				<circle cx={p.x} cy={p.y} r="7" fill={f ? COULEURS[f.couleur] : '#93c5fd'} stroke="#fafaf9" stroke-width="1.5" />
			{/if}
			<text x={p.x} y={p.y + 3.5} text-anchor="middle" font-size="10" font-weight="bold" class={f && ['blanc', 'jaune', 'gris', 'orange'].includes(f.couleur) ? 'fill-stone-900' : 'fill-white'}>{b.n}</text>
		{/each}
	{/if}
	{#if selection}
		{#each [selection.de, selection.a] as endpoint}
			{@const p = pos(endpoint)}
			<circle cx={p.x} cy={p.y} r="10" stroke="var(--accent)" stroke-width="3" fill="none" />
		{/each}
	{/if}
</svg>
