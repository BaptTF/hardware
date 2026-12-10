<script lang="ts">
	interface Props {
		selectedModule: string | null;
		includePms: boolean;
		onSelect: (id: string | null) => void;
	}

	let { selectedModule, includePms, onSelect }: Props = $props();

	function toggle(id: string) {
		onSelect(selectedModule === id ? null : id);
	}

	function dim(id: string): string {
		if (!selectedModule) return 'opacity-100';
		return selectedModule === id ? 'opacity-100' : 'opacity-25';
	}

	function ring(id: string): string {
		return selectedModule === id ? 'stroke-sky-400 stroke-[2.5]' : 'stroke-slate-600 stroke-[1.2]';
	}
</script>

<div class="rounded-xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
	<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
		<div>
			<h3 class="text-sm font-semibold text-stone-900 dark:text-slate-100">Schéma fonctionnel de câblage</h3>
			<p class="text-xs text-stone-500 dark:text-slate-400">
				Clique sur un module pour surligner ses liaisons et filtrer le tableau des broches.
			</p>
		</div>
		{#if selectedModule}
			<button
				type="button"
				onclick={() => onSelect(null)}
				class="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
			>
				Tout afficher
			</button>
		{/if}
	</div>

	<div class="overflow-x-auto">
		<svg viewBox="0 0 880 390" class="w-full min-w-[660px] select-none" role="img" aria-label="Schéma de câblage ESP32 DevKit V1">
			<!-- Background subtle grid -->
			<rect x="0" y="0" width="880" height="390" rx="12" class="fill-slate-950" />

			<!-- USB 5V PSU -->
			<g>
				<rect x="20" y="155" width="130" height="74" rx="10" class="fill-amber-950/60 stroke-amber-500/70 stroke-[1.5]" />
				<text x="85" y="182" text-anchor="middle" class="fill-amber-300 text-[12px] font-semibold">USB 5 V ≥ 2 A</text>
				<text x="85" y="200" text-anchor="middle" class="fill-amber-200/80 text-[10px]">Chargeur certifié</text>
				<text x="85" y="216" text-anchor="middle" class="fill-amber-200/60 text-[10px]">CSA / UL (USB-C)</text>
				<line x1="150" y1="192" x2="215" y2="192" class="stroke-amber-400 stroke-[2.5]" />
				<polygon points="215,192 207,187 207,197" class="fill-amber-400" />
			</g>

			<!-- ESP32 DevKit V1 center -->
			<g>
				<rect x="220" y="55" width="215" height="280" rx="12" class="fill-slate-900 stroke-sky-500/80 stroke-[2]" />
				<rect x="220" y="55" width="215" height="36" rx="12" class="fill-sky-950/90" />
				<text x="327" y="77" text-anchor="middle" class="fill-sky-300 text-[13px] font-bold">ESP32 DevKit V1 (38 br.)</text>
				<text x="327" y="106" text-anchor="middle" class="fill-slate-400 text-[10px]">WROOM-32 · esp-idf · BLE Proxy</text>

				<!-- Power pins label -->
				<rect x="234" y="122" width="86" height="22" rx="5" class="fill-amber-500/15 stroke-amber-500/40" />
				<text x="277" y="136" text-anchor="middle" class="fill-amber-300 font-mono text-[10px]">5V (VIN)</text>

				<rect x="334" y="122" width="86" height="22" rx="5" class="fill-emerald-500/15 stroke-emerald-500/40" />
				<text x="377" y="136" text-anchor="middle" class="fill-emerald-300 font-mono text-[10px]">3V3 + GND</text>

				<!-- Pin groups -->
				<text x="424" y="170" text-anchor="end" class="fill-cyan-300 font-mono text-[10px]">GPIO21 (SDA) / GPIO22 (SCL)</text>
				<text x="424" y="218" text-anchor="end" class="fill-violet-300 font-mono text-[10px]">GPIO25/32/33 (I2S)</text>
				<text x="424" y="268" text-anchor="end" class="fill-amber-300 font-mono text-[10px]">GPIO16 (RX2) / GPIO17 (TX2)</text>
				<text x="424" y="316" text-anchor="end" class="fill-rose-300 font-mono text-[10px]">GPIO27 (RX) / GPIO14 (TX)</text>
			</g>

			<!-- Wires: I2C Bus (cyan) -->
			<g class="transition-opacity duration-150 {selectedModule && !['bme280', 'scd41', 'bh1750'].includes(selectedModule) ? 'opacity-20' : 'opacity-100'}">
				<path d="M435 166 H500" class="fill-none stroke-cyan-400 stroke-[2]" />
				<path d="M500 62 V166" class="fill-none stroke-cyan-400 stroke-[2]" />
				<path d="M500 62 H565" class="fill-none stroke-cyan-400 stroke-[2]" />
				<path d="M500 114 H565" class="fill-none stroke-cyan-400 stroke-[2]" />
				<path d="M500 166 H565" class="fill-none stroke-cyan-400 stroke-[2]" />
				<circle cx="500" cy="114" r="3" class="fill-cyan-400" />
				<text x="468" y="158" text-anchor="middle" class="fill-cyan-300 font-mono text-[9px]">I2C 100kHz</text>
			</g>

			<!-- Wire: I2S (violet) -->
			<g class="transition-opacity duration-150 {dim('inmp441')}">
				<path d="M435 215 H565" class="fill-none stroke-violet-400 stroke-[2]" />
				<text x="500" y="208" text-anchor="middle" class="fill-violet-300 font-mono text-[9px]">I2S · 3,3 V</text>
			</g>

			<!-- Wire: UART2 LD2410C (amber) -->
			<g class="transition-opacity duration-150 {dim('ld2410c')}">
				<path d="M435 266 H565" class="fill-none stroke-amber-400 stroke-[2]" />
				<text x="500" y="259" text-anchor="middle" class="fill-amber-300 font-mono text-[9px]">UART 256k · 5 V</text>
			</g>

			<!-- Wire: UART1 PMS5003 (rose, dashed if disabled) -->
			<g class="transition-opacity duration-150 {includePms ? dim('pms5003') : 'opacity-25'}">
				<path
					d="M435 318 H565"
					class="fill-none stroke-rose-400 stroke-[2]"
					stroke-dasharray={includePms ? 'none' : '5 4'}
				/>
				<text x="500" y="311" text-anchor="middle" class="fill-rose-300 font-mono text-[9px]">UART 9600 · 5 V</text>
			</g>

			<!-- Module: BME280 -->
			<g
				class="cursor-pointer transition-opacity duration-150 {dim('bme280')}"
				onclick={() => toggle('bme280')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('bme280')}
			>
				<rect x="570" y="38" width="285" height="44" rx="8" class="fill-slate-900 {ring('bme280')}" />
				<text x="584" y="57" class="fill-slate-100 text-[12px] font-semibold">BME280 · Temp / Hum / Pression</text>
				<text x="584" y="72" class="fill-cyan-300 font-mono text-[10px]">3,3 V · I2C 0x76 · déporté ≥ 5–10 cm</text>
			</g>

			<!-- Module: SCD41 -->
			<g
				class="cursor-pointer transition-opacity duration-150 {dim('scd41')}"
				onclick={() => toggle('scd41')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('scd41')}
			>
				<rect x="570" y="92" width="285" height="44" rx="8" class="fill-slate-900 {ring('scd41')}" />
				<text x="584" y="111" class="fill-slate-100 text-[12px] font-semibold">SCD41 · CO2 (low_power_periodic)</text>
				<text x="584" y="126" class="fill-cyan-300 font-mono text-[10px]">3,3 V · I2C 0x62 · déporté ≥ 5–10 cm</text>
			</g>

			<!-- Module: BH1750 -->
			<g
				class="cursor-pointer transition-opacity duration-150 {dim('bh1750')}"
				onclick={() => toggle('bh1750')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('bh1750')}
			>
				<rect x="570" y="146" width="285" height="44" rx="8" class="fill-slate-900 {ring('bh1750')}" />
				<text x="584" y="165" class="fill-slate-100 text-[12px] font-semibold">BH1750 (GY-302) · Luminosité</text>
				<text x="584" y="180" class="fill-cyan-300 font-mono text-[10px]">3,3 V · I2C 0x23 · face à la lumière</text>
			</g>

			<!-- Module: INMP441 -->
			<g
				class="cursor-pointer transition-opacity duration-150 {dim('inmp441')}"
				onclick={() => toggle('inmp441')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('inmp441')}
			>
				<rect x="570" y="198" width="285" height="44" rx="8" class="fill-slate-900 {ring('inmp441')}" />
				<text x="584" y="217" class="fill-slate-100 text-[12px] font-semibold">INMP441 · Micro MEMS niveau sonore</text>
				<text x="584" y="232" class="fill-violet-300 font-mono text-[10px]">3,3 V · L/R→GND · WS25 / SCK32 / SD33</text>
			</g>

			<!-- Module: LD2410C -->
			<g
				class="cursor-pointer transition-opacity duration-150 {dim('ld2410c')}"
				onclick={() => toggle('ld2410c')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('ld2410c')}
			>
				<rect x="570" y="250" width="285" height="44" rx="8" class="fill-slate-900 {ring('ld2410c')}" />
				<text x="584" y="269" class="fill-slate-100 text-[12px] font-semibold">HLK-LD2410C · Radar présence 24 GHz</text>
				<text x="584" y="284" class="fill-amber-300 font-mono text-[10px]">5 V · TX→GPIO16 / RX→GPIO17 · sans métal</text>
			</g>

			<!-- Module: PMS5003 -->
			<g
				class="cursor-pointer transition-opacity duration-150 {includePms ? dim('pms5003') : 'opacity-35'}"
				onclick={() => toggle('pms5003')}
				role="button"
				tabindex="0"
				onkeydown={(e) => e.key === 'Enter' && toggle('pms5003')}
			>
				<rect
					x="570"
					y="302"
					width="285"
					height="44"
					rx="8"
					class="fill-slate-900 {ring('pms5003')}"
					stroke-dasharray={includePms ? 'none' : '5 4'}
				/>
				<text x="584" y="321" class="fill-slate-100 text-[12px] font-semibold">
					PMS5003 · Particules fines {includePms ? '' : '(option désactivée)'}
				</text>
				<text x="584" y="336" class="fill-rose-300 font-mono text-[10px]">5 V · RX←GPIO14 / TX→GPIO27 · ≥120 s</text>
			</g>
		</svg>
	</div>
</div>
