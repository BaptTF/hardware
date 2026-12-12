<script lang="ts">
	import { ArrowRight, Check, FileCode2, House, Laptop, LockKeyhole, Wifi, X } from '@lucide/svelte';

	let { number }: { number: number } = $props();
</script>

<figure class="dotted">
	{#if number === 2}
		<div class="flex flex-wrap justify-evenly gap-4">
			{#each [true, false] as correct}
				<div class="joint">
					<svg viewBox="0 0 280 150" role="img" aria-label={correct ? 'Soudure conique sur chaque pastille' : 'Pont de soudure reliant les deux broches'}>
						<rect x="10" y="76" width="260" height="18" rx="2" fill="#176153" />
						{#each [91, 189] as x}
							<g transform="translate({x} 0)">
								<rect x="-31" y="71" width="62" height="5" rx="1" fill="#dc9c24" />
								<rect x="-23" y="94" width="46" height="26" rx="5" fill="#303237" />
								<rect x="-6" y="18" width="12" height="124" rx="2" fill="#f6bb4a" stroke="#a47625" />
								{#if correct}
									<path d="M-27 71 Q-7 66 -6 34 H6 Q9 66 27 71Z" fill="#a6b1bf" stroke="#626c78" stroke-width="1.5" />
									<path d="M-15 65 Q-8 61 -5 47" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" />
								{/if}
							</g>
						{/each}
						{#if !correct}
							<path d="M63 71C57 30 100 38 122 53Q140 65 161 52C190 31 219 36 218 71Z" fill="#a6b1bf" stroke="#626c78" stroke-width="1.5" />
							<circle cx="140" cy="64" r="29" fill="none" stroke="#dc422f" stroke-width="2" stroke-dasharray="5 3" />
						{/if}
					</svg>
					<div class="flex items-center justify-center gap-1.5">
						{#if correct}<Check size={19} color="#159363" />Cônes séparés{:else}<X size={19} color="#dc422f" />Pont d’étain{/if}
					</div>
				</div>
			{/each}
		</div>
	{:else if number === 3 || number === 16}
		<div class="files">
			<div><FileCode2 size={22} />{number === 3 ? 'salon' : 'chambre'}.yaml <span>Nom et réglages de la pièce</span></div>
			<div><FileCode2 size={22} />multicapteur.yaml <span>Configuration partagée</span></div>
			<div><LockKeyhole size={22} />secrets.yaml <span>Wi-Fi et clé API · privé</span></div>
		</div>
	{:else if number === 4 || number === 5}
		<div class="link">
			<div><img src="/modules/esp32.webp" width="140" height="140" alt="" />ESP32 seul</div>
			{#if number === 4}
				<div><span class="cord"></span>USB data</div>
				<div><Laptop size={70} />Ordinateur</div>
			{:else}
				<div><Wifi size={38} color="var(--accent)" />Wi-Fi 2,4 GHz</div>
				<div><House size={62} />Home Assistant</div>
			{/if}
		</div>
	{:else if number === 6}
		<svg class="board" viewBox="0 0 540 278" role="img" aria-label="Détail de la plaque d’essai : le rail positif du haut en 3,3 V et celui du bas en 5 V, les deux négatifs à la masse. Deux groupes de cinq trous distincts pour SDA et SCL.">
			<rect x="69" y="6" width="465" height="266" rx="9" fill="#fff" stroke="#c9c9c6" />
			<path d="M70 140H533" stroke="#ecebe7" stroke-width="13" />
			{#each [{ name: '3V3', color: '#de3939' }, { name: 'GND', color: '#52545a' }, { name: '5V', color: '#ed7100' }, { name: 'GND', color: '#52545a' }] as rail, i}
				{@const y = [21, 45, 233, 257][i]}
				<text x="3" y={y + 6} fill={rail.color}>{rail.name}</text>
				<path d="M52 {y}H516" stroke={rail.color} stroke-width="3" />
				<text x="75" y={y+5} stroke="white" stroke-width="6" paint-order="stroke" fill={rail.color}>{i % 2 ? '−' : '+'}</text>
				{#each Array(24) as _, j}
					<circle cx={105 + j*17.5} cy={y} r="3.4" fill="#fff" stroke={rail.color} stroke-width="2.5" />
				{/each}
			{/each}
			{#each [68, 154] as base}
				{#each Array(24) as _, j}
					{#each Array(5) as _, k}
						<rect x={102 + j*17.5} y={base + k*14} width="6" height="6" rx="1" fill="#b3b3af" />
					{/each}
				{/each}
			{/each}
			{#each ['SDA', 'SCL'] as signal, i}
				{@const color = i ? '#14825b' : '#008cb6'}
				<rect x={307 + i*70} y="64" width="16" height="70" rx="7" fill={color} opacity=".5" stroke={color} />
				<text x={315 + i*70} y="147" text-anchor="middle" fill={color}>{signal}</text>
			{/each}
			<path d="M175 21V76" stroke="#fff" stroke-width="8" />
			<path d="M175 21V76" stroke="#de3939" stroke-width="3" />
			<path d="M210 45V76" stroke="#52545a" stroke-width="3" />
			<rect x="165" y="67" width="55" height="59" rx="6" fill="#262d39" />
			<rect x="199" y="67" width="20" height="59" rx="4" fill="#bfc8ce" />
			<text x="174" y="99" fill="white">+</text><text x="204" y="99" fill="#17171b">−</text>
		</svg>
		<figcaption>Vue partielle · La bande « − » du condensateur rejoint GND. SDA et SCL occupent deux colonnes séparées.</figcaption>
	{:else if number === 13}
		<svg viewBox="0 0 540 165" class="chart" role="img" aria-label="Historique idéal : durée de fonctionnement croissante, mémoire disponible stable pendant 24 heures">
			<path d="M30 20V132H511" stroke="currentColor" opacity=".5" fill="none" />
			<path d="M30 126L505 18" stroke="var(--accent)" stroke-width="4" fill="none" />
			<path d="M30 80l45 3 55-6 40 5 55-6 40 5 50-4 40 6 45-7 60 3 47-2" stroke="#009779" stroke-width="4" fill="none" />
			<text x="30" y="156">0 h</text><text x="465" y="156">24 h</text>
			<text x="65" y="59" fill="#009779">Heap libre</text><text x="340" y="34" fill="var(--accent)">Uptime</text>
		</svg>
		<figcaption>Exemple théorique, pas des données mesurées sur le prototype.</figcaption>
	{:else if number === 14}
		<div class="link">
			<div>SCD41<strong>21,5 °C</strong></div>
			<ArrowRight />
			<div>Référence<strong>22 °C</strong></div>
			<ArrowRight />
			<div>Nouvel offset<strong>3,5 °C</strong></div>
		</div>
		<figcaption>Exemple : 4,0 + (21,5 − 22,0) = 3,5 °C</figcaption>
	{:else if number === 15}
		<div class="finishes">
			<a href="#soude"><img src="/esp32-soude.webp" width="2100" height="1449" alt="Modules sur une carte support sans breadboard" />Carte soudée en 3D</a>
			<a href="#boitier"><img src="/esp32-eclate.webp" width="2100" height="1449" alt="Vue éclatée du socle, de la carte et du couvercle ventilé" />Boîtier en 3D</a>
		</div>
		<figcaption>Après le test de 24 h, passe à la <a class="text-link" href="#pcb">fabrication de la MC-A</a>. Les connecteurs, les supports et l’alimentation de cette variante ne sont pas dans le panier de la plaque d’essai.</figcaption>
	{/if}
</figure>

<style>
	figure { margin-top: 22px; border: 1px solid var(--line); padding: 24px; border-radius: 12px; font-weight: 700; color: var(--ink); text-align: center; font-size: 14px; }
	.joint { width: min(100%, 265px); }
	.link { display: flex; align-items: center; justify-content: space-evenly; gap: 12px; }
	.link div { display: grid; justify-items: center; align-items: center; grid-template-rows: 100px auto; text-align: center; }
	.link img { height: 95px; width: auto; }
	.link div:has(strong) { grid-template-rows: auto; }
	.link strong { font-size: 22px; color: var(--accent-text); }
	.cord { width: clamp(54px, 12vw, 155px); background: var(--ink); height: 5px; }
	.cord { box-shadow: -10px 0 0 2px var(--muted), 10px 0 0 2px var(--muted); }
	.finishes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; color: var(--accent-text); }
	.finishes a:hover { text-decoration: underline; }
	.finishes img { width: 100%; margin-bottom: 6px; }
	.files { display: grid; gap: 12px; }
	.files div { display: flex; align-items: center; text-align: left; gap: 12px; font: 600 14px var(--font-mono); flex-wrap: wrap; }
	.files span { font: 550 14px var(--font-sans); color: var(--body); margin-left: auto; }
	.board, .chart { margin: auto; max-width: 570px; width: 100%; font: 700 17px var(--font-mono); fill: currentColor; }
	figcaption { margin-top: 16px; color: var(--body); font-size: 13px; font-weight: 550; line-height: 1.6; }
	@media (width < 580px) {
		figure { padding: 12px; font-size: 12px; }
		.link div { grid-template-rows: 68px auto; }
		.link img, .link :global(svg) { max-width: 64px; height: auto; }
		.link { gap: 5px; }
		.link strong { font-size: 16px; }
		.files span { width: 100%; margin: 0; }
		.files div { gap: 5px; }
	}
</style>
