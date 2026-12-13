<script lang="ts">
	import { Download } from '@lucide/svelte';
	import CodeBlock from './CodeBlock.svelte';
	import receiver from '../../../../projects/niveau-bassin/firmware/maison.yaml?raw';
	import sender from '../../../../projects/niveau-bassin/firmware/src/main.cpp?raw';
	import protocol from '../../../../projects/niveau-bassin/firmware/pond.h?raw';
	import ini from '../../../../projects/niveau-bassin/firmware/platformio.ini?raw';
	import alert from '../../../../projects/niveau-bassin/firmware/alerte.yaml?raw';

	let { notes, record }: { notes: Record<string, string>; record: (key: string, value: string) => void } = $props();
	const fields = [
		['fond', 'Face → fond (mm)'], ['plein', 'Face → trop-plein (mm)'],
		['bas', 'Seuil bas (cm d’eau)'], ['haut', 'Seuil haut (cm d’eau)']
	];
	const values = $derived(fields.map(([id]) => Number(notes[id]?.replace(',', '.'))));
	const [bottom, full, low, high] = $derived(values);
	const valid = $derived(Number.isInteger(bottom) && Number.isInteger(full) && full > 30 && bottom > full &&
		bottom <= 4500 && low > 0 && low < high && high <= (bottom - full) / 10);
	const yaml = $derived(valid ? receiver.replace(/(fond_mm|plein_mm|bas_cm|haut_cm): "0"/g, (_, key: string) =>
		`${key}: "${key === 'fond_mm' ? bottom : key === 'plein_mm' ? full : key === 'bas_cm' ? low : high}"`) : receiver);
	const profiles = [
		['radio', 'Essai sans capteur', 'USB seul · compteur et qualité radio, aucune hauteur.'],
		['banc', 'Essai avec capteur', 'USB seul · médiane en mm, hauteur désactivée.'],
		['solaire', 'Solaire', 'AxON 5 V · hauteur et seuils après calibration, sans mesure de batterie.'],
		['solaire-mesure', 'Solaire + tension', 'AxON 5 V et fil de mesure vérifié sur GPIO4.'],
		['bassin', 'Pack seul', 'Pack 1S seul · mesure, tension et seuils après calibration.']
	];
	let selected = $state(0);
	const files = $derived([
		['maison.yaml', yaml], ['platformio.ini', ini], ['src/main.cpp', sender], ['pond.h', protocol], ['alerte.yaml', alert]
	]);
</script>

<section class="sheet panel space-y-4">
	<span class="label-mono">NB-A · Deux cartes, deux programmes</span>
	<h2 class="title">Tester la liaison avant de mesurer l’eau</h2>
	<p>Débranche entièrement le faisceau solaire et le pack avant de connecter l’USB. Programme le récepteur en premier : les anciens fichiers ne reconnaissent pas le profil solaire. Fixe les antennes 868 MHz avant toute alimentation.</p>
	<div class="flex gap-4 items-center flex-wrap">
		<a href="/bassin/NB-A-firmware.zip" download class="button primary"><Download size={17}/>Télécharger les sources</a>
		<a href="#fabrication" class="text-link">Vérifier le câblage</a>
	</div>
	<p class="meta">Décompresse le ZIP et ouvre un terminal dans le dossier contenant platformio.ini. Les commandes supposent PlatformIO Core 6.1 et ESPHome 2026.5 ou compatible. Profils compilés, pas encore testés sur les modules physiques.</p>
	<h3>01 · Récepteur maison</h3>
	<p>Copie <code>secrets.yaml.example</code> vers <code>secrets.yaml</code>. Renseigne le Wi-Fi local, un mot de passe OTA unique et une clé API générée localement avec <code>openssl rand -base64 32</code>. Ne saisis aucun secret sur le site. Garde <code>pond.h</code> à côté du YAML.</p>
	<CodeBlock code={'esphome config maison.yaml\nesphome run maison.yaml'} />
	<p>Choisis le port série du CP2102 pour le premier flash. Si la connexion bloque, maintiens USER, appuie puis relâche RESET et relâche USER lorsque l’écriture commence. Ouvre ensuite les journaux réseau avec <code>esphome logs maison.yaml</code>. Alimente le récepteur sur sa propre prise USB 5 V.</p>
	<h3>02 · Émetteur bassin</h3>
	<div class="options">
		{#each profiles as profile, i}
			<button type="button" class="button" aria-pressed={selected === i} onclick={() => selected = i}>{profile[1]}</button>
		{/each}
	</div>
	<strong>{profiles[selected][2]}</strong>
	<CodeBlock code={`pio run -e ${profiles[selected][0]} -t upload${selected < 2 ? '\npio device monitor -b 115200' : ''}`} />
	{#if selected === 0}
		<p>Sur les deux cartes HF en France : 868,1 MHz, 125 kHz, SF9, CR 4/5, préambule 8, CRC radio, réseau privé 0x12. L’émetteur est réglé à 10 dBm. RadioLib écrit les octets 0x14 et 0x24 attendus par ESPHome. Pour essayer SF10, change <code>POND_SF</code> dans platformio.ini et <code>sf</code> dans maison.yaml puis reflashe les deux cartes.</p>
		<p>À chaque réveil, vérifie <code>tx=0</code>, puis compare les compteurs de la même session. Une minute de veille sépare les essais. Au bassin, utilise une alimentation USB qui ne se coupe pas à faible courant. <a href="#questions" class="text-link">Noter le taux de réception</a>.</p>
	{:else if selected === 1}
		<p>Hors tension, branche la sonde. À chaque réveil, trois trames UART valides sont attendues en 2,5 s. Essaie une cible plane à 30, 60 puis 100 cm : attends environ 300, 600 et 1 000 mm. <code>65535</code> indique une donnée absente, jamais une cuve vide. Vérifie Ve, GND et le sens TX → GPIO18 si la mesure manque.</p>
	{:else if selected === 2 || selected === 3}
		<p>Retire l’USB. Laisse JP1 vide. Raccorde le <a class="text-link" href="#fabrication">faisceau 5 V AxON</a>. Vérifie « Solaire » puis un relevé environ toutes les 15 min.</p>
		{#if selected === 2}
			<p>Blanc et jaune isolés séparément. « Tension pack » inconnue est normal : la sortie régulée à 5 V ne mesure pas l’état de la batterie.</p>
		{:else}
			<p>Seulement après vérification de la sortie jaune et câblage du filtre sur GPIO4. Le programme double la mesure du signal et ignore les entrées hors de 1,55 à 2,15 V. Compare au multimètre avant toute alerte.</p>
		{/if}
	{:else}
		<p>Après le flash, retire le câble USB puis branche le pack protégé en vérifiant sa polarité. La carte émet puis dort 15 minutes. Compare la tension publiée au multimètre : le calcul suppose le pont 390 kΩ / 100 kΩ du schéma V3. En l’absence de tension cohérente, vérifie la révision avant d’utiliser une alerte batterie.</p>
	{/if}
	<p class="meta">Le protocole contrôle les 12 octets, la version, le CRC8 et la progression du compteur dans chaque session. Le lien LoRa n’est pas authentifié : télémétrie uniquement, pas de commande de pompe ou de vanne.</p>
</section>

<section class="sheet panel space-y-4">
	<h3>03 · Étalonner avec tes mesures</h3>
	<p>Les valeurs sont volontairement vides. Le ZIP d’origine laisse la hauteur désactivée. Après le relevé, saisis les distances en <strong>millimètres</strong> et les seuils en <strong>centimètres</strong>, remplace le fichier maison.yaml par la version personnalisée ci-dessous et relance <code>esphome run maison.yaml</code> par réseau.</p>
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
		{#each fields as [id, label]}
			<label>{label}<input inputmode="decimal" value={notes[id] ?? ''} oninput={e => record(id, e.currentTarget.value)} placeholder="À relever" /></label>
		{/each}
	</div>
	<div class="summary" role="status">
		{#if valid}
			<strong>Hauteur au trop-plein : {((bottom-full)/10).toLocaleString('fr-FR')} cm</strong>
			<p>Vérifie que la paroi la plus proche est idéalement à plus de {Math.ceil(bottom / 10 * Math.tan(Math.PI / 6))} cm de l’axe à vide. Cette estimation utilise le cône nominal de 60°, à confirmer par essai.</p>
		{:else}
			Distances en mm entiers : 30 &lt; trop-plein &lt; fond ≤ 4 500. Seuils en cm : 0 &lt; bas &lt; haut ≤ (fond − trop-plein) ÷ 10.
		{/if}
	</div>
	{#if valid}
		<CodeBlock code={yaml} filename="maison.yaml · personnalisé" downloadName="maison.yaml" maxHeight="max-h-60" />
	{/if}
	<h3>04 · Intégrer à Home Assistant</h3>
	<p>Dans Paramètres → Appareils et services → ESPHome, ajoute <code>bassin-maison.local</code> ou son IP et la clé API. Contrôle le profil, le compteur, le RSSI et le SNR. En profil Solaire ou Bassin, la hauteur vaut (fond − distance) ÷ 10. Le pourcentage mesure une hauteur, pas un volume.</p>
	<p>Copie <code>alerte.yaml</code> dans <code>config/blueprints/automation/bassin/</code> sur Home Assistant. Recharge les automatisations. Dans Paramètres → Automatisations et scènes, crée une automatisation à partir du plan pour chaque défaut : silence, mesure à vérifier, dernier niveau bas et dernier niveau haut. Sélectionne les actions de notification et de retour. Ajoute un seuil de tension séparé après étalonnage du pack.</p>
	<p>En mode banc, débranche la sonde hors tension puis redémarre : attends un défaut, pas zéro cm. Pour tester le silence rapidement, règle <code>silence: 3min</code> sur le récepteur, vérifie une réception puis coupe l’émetteur. Après rétablissement, remets <code>60min</code> avant le passage à 15 minutes. Les deux indicateurs de seuil conservent le dernier état connu en cas de défaut.</p>
	{#each files as [name, code]}
		<details><summary>{name}{name === 'maison.yaml' && valid ? ' · personnalisé' : ''}</summary>
			<CodeBlock filename={name} downloadName={name.split('/').at(-1)} {code} />
		</details>
	{/each}
</section>

<style>
	.label-mono { color: var(--accent-text); }
	h3 { padding-top: 12px; }
	label { flex-direction: column; font-weight: 700; font-size: 14px; }
	input { width: 100%; min-width: 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--subtle); font-weight: 500; font-size: 16px; }
	summary { cursor: pointer; font-weight: 750; margin-block: 12px; }
	p code { font: 600 .9em var(--font-mono); color: var(--ink); }
	@media (width < 520px) { .button { font-size: 13px; } }
</style>
