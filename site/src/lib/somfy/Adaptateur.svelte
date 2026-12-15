<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { ADAPTATEUR } from './montage';
</script>

<figure class="dotted">
	<svg viewBox="0 0 524 242" role="img" aria-label={t('Repérage du CH340G : cavalier S1 côté 3V3 pour les signaux, sortie 5V distincte pour alimenter la carte', 'CH340G layout: S1 jumper set to 3V3 for signals, separate 5V output for board power')}>
		<defs>
			<linearGradient id="plug">
				<stop stop-color="#9399a0" /><stop offset=".55" stop-color="#eceeef" /><stop offset="1" stop-color="#aaafb2" />
			</linearGradient>
		</defs>
		<g transform="translate(22 80)">
			<rect x="0" y="6" width="65" height="68" rx="3" fill="url(#plug)" stroke="#899296" />
			<path d="M17 15h13v11H17zM17 54h13v11H17z" fill="#414548" />
			<rect x="60" y="-25" width="253" height="132" rx="7" fill="#303533" stroke="#111" stroke-width="2" />
			<path d="M68 15h29v20h25M70 66h34V49h18M173 24h33v27h72M178 49h16v26h90" fill="none" stroke="#62736c" stroke-width="3" />
			{#each Array(8) as _, i}
				<rect x={112+i*10} y="6" width="5" height="65" rx="1" fill="url(#plug)" />
			{/each}
			<rect x="106" y="15" width="88" height="46" rx="4" fill="#161918" />
			<text x="150" y="43" text-anchor="middle" fill="#f2f4f3" font-size="16">CH340G</text>
			<text x="206" y="18" fill="white" font-size="14">S1</text>
			<rect x="230" y="0" width="57" height="22" rx="3" fill="#151815" />
			<rect x="273" y="7" width="7" height="7" fill="#fae098" />
			<rect x="228" y="-2" width="40" height="26" rx="3" fill="#f27c37" stroke="#fed098" stroke-width="2" />
			<text x="247" y="41" text-anchor="middle" font-size="13" fill="white">3V3</text>
			<text x="281" y="41" text-anchor="middle" font-size="13" fill="white">5V</text>
			{#each ADAPTATEUR as pin, i}
				<rect x="309" y={-19+i*25} width="20" height="20" rx="3" fill="#191c1d" />
				<rect x="327" y={-13+i*25} width="34" height="8" rx="1" fill="#e1b55c" />
				<text x="374" y={-3+i*25} font-size="17" fill="var(--ink)">{pin}</text>
			{/each}
		</g>
		<g fill="var(--accent-text)" font-size="16" font-weight="bold">
			<text x="25" y="30">{t('Signaux : S1 sur 3V3', 'Signals: S1 on 3V3')}</text>
			<path d="M234 25H270V71M465 64V39" stroke="currentColor" color="var(--accent)" fill="none" stroke-width="2"/>
			<text x="497" y="30" text-anchor="end">{t('Alim. 5 V', '5 V supply')}</text>
			<text x="447" y="77">→ WT32</text>
			<text x="447" y="177">→ WT32</text>
		</g>
		<text x="262" y="224" text-anchor="middle" font-size="14" fill="var(--body)">{t('Repères de principe · vérifie les inscriptions', 'Layout for reference · check the labels')}</text>
	</svg>
</figure>

<style>
	figure { margin-top: 20px; padding: 12px 5px; border-radius: 12px; border: 1px solid var(--line); }
	svg { width: 100%; max-width: 590px; margin: auto; font-family: var(--font-mono); }
</style>
