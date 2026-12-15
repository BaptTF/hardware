<script lang="ts">
	import { t } from '$lib/stores/language.svelte';
	import { englishYaml } from '$lib/data/firmware';
	import { Download } from '@lucide/svelte';
	import CodeBlock from './CodeBlock.svelte';
	import receiver from '../../../../projects/niveau-bassin/firmware/maison.yaml?raw';
	import sender from '../../../../projects/niveau-bassin/firmware/src/main.cpp?raw';
	import protocol from '../../../../projects/niveau-bassin/firmware/pond.h?raw';
	import ini from '../../../../projects/niveau-bassin/firmware/platformio.ini?raw';
	import alert from '../../../../projects/niveau-bassin/firmware/alerte.yaml?raw';

	let { notes, record }: { notes: Record<string, string>; record: (key: string, value: string) => void } = $props();
	const fields = $derived([
		['fond', t('Face → fond (mm)', 'Face → bottom (mm)')], ['plein', t('Face → trop-plein (mm)', 'Face → overflow (mm)')],
		['bas', t('Seuil bas (cm d’eau)', 'Low threshold (cm of water)')], ['haut', t('Seuil haut (cm d’eau)', 'High threshold (cm of water)')]
	]);
	const values = $derived(fields.map(([id]) => Number(notes[id]?.replace(',', '.'))));
	const [bottom, full, low, high] = $derived(values);
	const valid = $derived(Number.isInteger(bottom) && Number.isInteger(full) && full > 30 && bottom > full &&
		bottom <= 4500 && low > 0 && low < high && high <= (bottom - full) / 10);
	const template = $derived(t(receiver, englishYaml(receiver)));
	const yaml = $derived(valid ? template.replace(/(fond_mm|plein_mm|bas_cm|haut_cm): "0"/g, (_, key: string) =>
		`${key}: "${key === 'fond_mm' ? bottom : key === 'plein_mm' ? full : key === 'bas_cm' ? low : high}"`) : template);
	const profiles = $derived([
		['radio', t('Essai sans capteur', 'Test without sensor'), t('USB seul · compteur et qualité radio, aucune hauteur.', 'USB only · counter and radio quality, no level.')],
		['banc', t('Essai avec capteur', 'Test with sensor'), t('USB seul · médiane en mm, hauteur désactivée.', 'USB only · median in mm, level disabled.')],
		['solaire', t('Solaire', 'Solar'), t('AxON 5 V · hauteur et seuils après calibration, sans mesure de batterie.', 'AxON 5 V · level and thresholds after calibration, no battery measurement.')],
		['solaire-mesure', t('Solaire + tension', 'Solar + voltage'), t('AxON 5 V et fil de mesure vérifié sur GPIO4.', 'AxON 5 V and verified sense wire on GPIO4.')],
		['bassin', t('Pack seul', 'Battery only'), t('Pack 1S seul · mesure, tension et seuils après calibration.', '1S pack only · readings, voltage and thresholds after calibration.')]
	]);
	let selected = $state(0);
	const files = $derived([
		['maison.yaml', yaml], ['platformio.ini', ini], ['src/main.cpp', sender], ['pond.h', protocol], ['alerte.yaml', t(alert, englishYaml(alert))]
	]);
</script>

<section class="sheet panel space-y-4">
	<span class="label-mono">{t('NB-A · Deux cartes, deux programmes', 'NB-A · Two boards, two programs')}</span>
	<h2 class="title">{t('Tester la liaison avant de mesurer l’eau', 'Test the link before measuring water level')}</h2>
	<p>{t('Débranche entièrement le faisceau solaire et le pack avant de connecter l’USB. Programme le récepteur en premier : les anciens fichiers ne reconnaissent pas le profil solaire. Fixe les antennes 868 MHz avant toute alimentation.', 'Disconnect the entire solar harness and battery pack before connecting USB. Program the receiver first: older files do not recognise the solar profile. Attach the 868 MHz antennas before applying power.')}</p>
	<div class="flex gap-4 items-center flex-wrap">
		<a href="/bassin/NB-A-firmware.zip" download class="button primary"><Download size={17}/>{t('Télécharger les sources', 'Download source files')}</a>
		<a href="#fabrication" class="text-link">{t('Vérifier le câblage', 'Check wiring')}</a>
	</div>
	<p class="meta">{t('Décompresse le ZIP et ouvre un terminal dans le dossier contenant platformio.ini. Les commandes supposent PlatformIO Core 6.1 et ESPHome 2026.5 ou compatible. Profils compilés, pas encore testés sur les modules physiques.', 'Extract the ZIP and open a terminal in the directory containing platformio.ini. These commands assume PlatformIO Core 6.1 and ESPHome 2026.5 or compatible versions. The profiles compile but have not been tested on physical boards.')}</p>
	<h3>{t('01 · Récepteur maison', '01 · Home receiver')}</h3>
	<p>{t('Copie', 'Copy')} <code>secrets.yaml.example</code> {t('vers', 'to')} <code>secrets.yaml</code>{t('. Renseigne le Wi-Fi local, un mot de passe OTA unique et une clé API générée localement avec', '. Enter your local Wi-Fi details, a unique OTA password and an API key generated locally with')} <code>openssl rand -base64 32</code>{t('. Ne saisis aucun secret sur le site. Garde', '. Do not enter any secrets on this site. Keep')} <code>pond.h</code> {t('à côté du YAML.', 'alongside the YAML file.')}</p>
	<CodeBlock code={'esphome config maison.yaml\nesphome run maison.yaml'} />
	<p>{t('Choisis le port série du CP2102 pour le premier flash. Si la connexion bloque, maintiens USER, appuie puis relâche RESET et relâche USER lorsque l’écriture commence. Ouvre ensuite les journaux réseau avec', 'Select the CP2102 serial port for the first flash. If it hangs, hold USER, press and release RESET, then release USER when writing starts. Open the network logs with')} <code>esphome logs maison.yaml</code>{t('. Alimente le récepteur sur sa propre prise USB 5 V.', '. Power the receiver from its own 5 V USB outlet.')}</p>
	<h3>{t('02 · Émetteur bassin', '02 · Pond transmitter')}</h3>
	<div class="options">
		{#each profiles as profile, i}
			<button type="button" class="button" aria-pressed={selected === i} onclick={() => selected = i}>{profile[1]}</button>
		{/each}
	</div>
	<strong>{profiles[selected][2]}</strong>
	<CodeBlock code={`pio run -e ${profiles[selected][0]} -t upload${selected < 2 ? '\npio device monitor -b 115200' : ''}`} />
	{#if selected === 0}
		<p>{t('Sur les deux cartes HF en France : 868,1 MHz, 125 kHz, SF9, CR 4/5, préambule 8, CRC radio, réseau privé 0x12. L’émetteur est réglé à 10 dBm. RadioLib écrit les octets 0x14 et 0x24 attendus par ESPHome. Pour essayer SF10, change', 'On both HF boards in France: 868.1 MHz, 125 kHz, SF9, CR 4/5, preamble 8, radio CRC, private network 0x12. The transmitter is set to 10 dBm. RadioLib writes the 0x14 and 0x24 bytes expected by ESPHome. To try SF10, change')} <code>POND_SF</code> {t('dans platformio.ini et', 'in platformio.ini and')} <code>sf</code> {t('dans maison.yaml puis reflashe les deux cartes.', 'in maison.yaml, then flash both boards again.')}</p>
		<p>{t('À chaque réveil, vérifie', 'On each wake-up, check')} <code>tx=0</code>{t(', puis compare les compteurs de la même session. Une minute de veille sépare les essais. Au bassin, utilise une alimentation USB qui ne se coupe pas à faible courant.', ', then compare counters from the same session. The boards sleep for one minute between tests. At the pond, use a USB supply that stays on at low current.')} <a href="#questions" class="text-link">{t('Noter le taux de réception', 'Record the reception rate')}</a>.</p>
	{:else if selected === 1}
		<p>{t('Hors tension, branche la sonde. À chaque réveil, trois trames UART valides sont attendues en 2,5 s. Essaie une cible plane à 30, 60 puis 100 cm : attends environ 300, 600 et 1 000 mm.', 'With power off, connect the probe. On each wake-up, the firmware expects three valid UART frames within 2.5 s. Try a flat target at 30, 60 and 100 cm. Expect about 300, 600 and 1,000 mm.')} <code>65535</code> {t('indique une donnée absente, jamais une cuve vide. Vérifie Ve, GND et le sens TX → GPIO18 si la mesure manque.', 'means a missing reading, never an empty pond. Check Ve, GND and the TX → GPIO18 connection if no reading arrives.')}</p>
	{:else if selected === 2 || selected === 3}
		<p>{t('Retire l’USB. Laisse JP1 vide. Raccorde le', 'Unplug USB. Leave JP1 empty. Connect the')} <a class="text-link" href="#fabrication">{t('faisceau 5 V AxON', 'AxON 5 V harness')}</a>{t('. Vérifie « Solaire » puis un relevé environ toutes les 15 min.', '. Check for solar mode and a reading roughly every 15 min.')}</p>
		{#if selected === 2}
			<p>{t('Blanc et jaune isolés séparément. « Tension pack » inconnue est normal : la sortie régulée à 5 V ne mesure pas l’état de la batterie.', 'Insulate white and yellow separately. An unknown pack voltage is normal: the regulated 5 V output does not indicate battery state.')}</p>
		{:else}
			<p>{t('Seulement après vérification de la sortie jaune et câblage du filtre sur GPIO4. Le programme double la mesure du signal et ignore les entrées hors de 1,55 à 2,15 V. Compare au multimètre avant toute alerte.', 'Only use this after verifying the yellow output and wiring the filter on GPIO4. The program doubles the signal reading and ignores inputs outside 1.55–2.15 V. Compare with a multimeter before setting alerts.')}</p>
		{/if}
	{:else}
		<p>{t('Après le flash, retire le câble USB puis branche le pack protégé en vérifiant sa polarité. La carte émet puis dort 15 minutes. Compare la tension publiée au multimètre : le calcul suppose le pont 390 kΩ / 100 kΩ du schéma V3. En l’absence de tension cohérente, vérifie la révision avant d’utiliser une alerte batterie.', 'After flashing, unplug USB and check polarity before connecting the protected pack. The board transmits, then sleeps for 15 minutes. Compare the reported voltage with a meter. The calculation assumes the 390 kΩ / 100 kΩ divider in the V3 schematic. If the reading is inconsistent, check the board revision before using a battery alert.')}</p>
	{/if}
	<p class="meta">{t('Le protocole contrôle les 12 octets, la version, le CRC8 et la progression du compteur dans chaque session. Le lien LoRa n’est pas authentifié : télémétrie uniquement, pas de commande de pompe ou de vanne.', 'The protocol checks all 12 bytes, the version, CRC8 and counter progression in each session. The LoRa link is unauthenticated: use it for monitoring only, never for pump or valve control.')}</p>
</section>

<section class="sheet panel space-y-4">
	<h3>{t('03 · Étalonner avec tes mesures', '03 · Calibrate with your measurements')}</h3>
	<p>{t('Les valeurs sont volontairement vides. Le ZIP d’origine laisse la hauteur désactivée. Après le relevé, saisis les distances en', 'These fields are intentionally blank. The original ZIP leaves level reporting disabled. After taking measurements, enter distances in')} <strong>{t('millimètres', 'millimetres')}</strong> {t('et les seuils en', 'and thresholds in')} <strong>{t('centimètres', 'centimetres')}</strong>{t(', remplace le fichier maison.yaml par la version personnalisée ci-dessous et relance', ', replace maison.yaml with the customised file below and run')} <code>esphome run maison.yaml</code> {t('par réseau.', 'over the network.')}</p>
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
		{#each fields as [id, label]}
			<label>{label}<input inputmode="decimal" value={notes[id] ?? ''} oninput={e => record(id, e.currentTarget.value)} placeholder={t('À relever', 'To measure')} /></label>
		{/each}
	</div>
	<div class="summary" role="status">
		{#if valid}
			<strong>{t('Hauteur au trop-plein :', 'Water level at overflow:')} {((bottom-full)/10).toLocaleString(t('fr-FR', 'en-GB'))} cm</strong>
			<p>{t('Vérifie que la paroi la plus proche est idéalement à plus de', 'Ideally, the nearest wall should be more than')} {Math.ceil(bottom / 10 * Math.tan(Math.PI / 6))} {t('cm de l’axe à vide. Cette estimation utilise le cône nominal de 60°, à confirmer par essai.', 'cm from the beam axis when empty. This estimate uses the nominal 60° cone. Confirm by testing.')}</p>
		{:else}
			{t('Distances en mm entiers : 30 < trop-plein < fond ≤ 4 500. Seuils en cm : 0 < bas < haut ≤ (fond − trop-plein) ÷ 10.', 'Whole millimetres: 30 < overflow < bottom ≤ 4,500. Thresholds in cm: 0 < low < high ≤ (bottom − overflow) ÷ 10.')}
		{/if}
	</div>
	{#if valid}
		<CodeBlock code={yaml} filename={t('maison.yaml · personnalisé', 'maison.yaml · customised')} downloadName="maison.yaml" maxHeight="max-h-60" />
	{/if}
	<h3>{t('04 · Intégrer à Home Assistant', '04 · Connect to Home Assistant')}</h3>
	<p>{t('Dans Paramètres → Appareils et services → ESPHome, ajoute', 'Under Settings → Devices & services → ESPHome, add')} <code>bassin-maison.local</code> {t('ou son IP et la clé API. Contrôle le profil, le compteur, le RSSI et le SNR. En profil Solaire ou Bassin, la hauteur vaut (fond − distance) ÷ 10. Le pourcentage mesure une hauteur, pas un volume.', 'or its IP address and the API key. Check the profile, counter, RSSI and SNR. In solar or pond mode, level = (bottom − distance) ÷ 10. The percentage represents height, not volume.')}</p>
	<p>{t('Copie', 'Copy')} <code>alerte.yaml</code> {t('dans', 'into')} <code>config/blueprints/automation/bassin/</code> {t('sur Home Assistant. Recharge les automatisations. Dans Paramètres → Automatisations et scènes, crée une automatisation à partir du plan pour chaque défaut : silence, mesure à vérifier, dernier niveau bas et dernier niveau haut. Sélectionne les actions de notification et de retour. Ajoute un seuil de tension séparé après étalonnage du pack.', 'in Home Assistant. Reload automations. Under Settings → Automations & scenes, create an automation from the blueprint for each fault: radio silence, suspect reading, last level low and last level high. Select notification and recovery actions. Add a separate voltage threshold after calibrating the pack.')}</p>
	<p>{t('En mode banc, débranche la sonde hors tension puis redémarre : attends un défaut, pas zéro cm. Pour tester le silence rapidement, règle', 'In bench mode, disconnect power, unplug the probe and restart. Expect a fault, not zero cm. For a quick radio silence test, set')} <code>silence: 3min</code> {t('sur le récepteur, vérifie une réception puis coupe l’émetteur. Après rétablissement, remets', 'on the receiver, confirm reception, then turn off the transmitter. Once reception resumes, restore')} <code>60min</code> {t('avant le passage à 15 minutes. Les deux indicateurs de seuil conservent le dernier état connu en cas de défaut.', 'before switching to 15-minute intervals. Both threshold indicators retain their last known state during a fault.')}</p>
	<p class="meta">{t('L’archive contient les sources originales en français.', 'The ZIP contains the original French sources. For English display names, use the YAML files below. Keep existing entity names when updating an installation.')}</p>
	{#each files as [name, code]}
		<details><summary>{name}{name === 'maison.yaml' && valid ? t(' · personnalisé', ' · customised') : ''}</summary>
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
