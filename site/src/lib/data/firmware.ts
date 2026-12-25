// Localise only known YAML comments and UI labels. Never rewrite identifiers,
// substitutions, !secret keys or values from the user's calibration notebook.
const comments = new Map([
	['Multicapteur de pièce — ESP32 DevKit V1 (WROOM-32, 38 broches), ESPHome >= 2026.11, framework esp-idf', 'Room multisensor — ESP32 DevKit V1 (WROOM-32, 38 pins), ESPHome >= 2026.11, esp-idf framework'],
	['Capteurs : LD2410C (présence), BME280, SCD41, BH1750, INMP441 (niveau sonore) ; PMS5003 en option via pms5003.yaml', 'Sensors: LD2410C (presence), BME280, SCD41, BH1750, INMP441 (sound level); optional PMS5003 via pms5003.yaml'],
	['+ proxy Bluetooth actif pour Home Assistant.', '+ active Bluetooth proxy for Home Assistant.'],
	['Une unité par pièce : ne pas flasher ce fichier directement, créer `<piece>.yaml` qui fixe', 'One unit per room: do not flash this file directly. Create `<room>.yaml` to set'],
	['`room` / `friendly_room` et l\'inclut via `packages:` (voir README, section 6).', '`room` / `friendly_room` and include this file via `packages:` (see README, section 6).'],
	['identifiant court, minuscules, sans accents ni espaces', 'short lowercase ID, no accents or spaces'],
	['nom affiché dans Home Assistant', 'display name in Home Assistant'],
	['Calibration niveau sonore : dB SPL ≈ dBFS + offset.', 'Sound level calibration: dB SPL ≈ dBFS + offset.'],
	['INMP441 : sensibilité -26 dBFS @ 94 dB SPL  =>  94 - (-26) = 120. Affiner avec un sonomètre.', 'INMP441: sensitivity -26 dBFS @ 94 dB SPL  =>  94 - (-26) = 120. Fine-tune with a sound level meter.'],
	['Correction température SCD41 (auto-échauffement) — à ajuster contre un thermomètre de référence', 'SCD41 temperature offset (self-heating) — adjust against a reference thermometer'],
	['"0x77" si SDO relié à 3V3 (à surcharger dans le fichier de la pièce)', '"0x77" if SDO is tied to 3V3 (override in the room file)'],
	['recommandé pour bluetooth_proxy (moins de RAM qu\'Arduino)', 'recommended for bluetooth_proxy (uses less RAM than Arduino)'],
	['réutilise la clé de l\'API (recommandé ; plus léger que `password`)', 'reuse the API key (recommended; lighter than `password`)'],
	['IP/DNS fixes optionnels : décommenter si besoin', 'Optional static IP/DNS: uncomment if needed'],
	['---------- Bluetooth : proxy actif pour Home Assistant ----------', '---------- Bluetooth: active proxy for Home Assistant ----------'],
	['scan passif = moins de charge CPU/RAM ; HA bascule en actif au besoin', 'passive scan reduces CPU/RAM use; HA switches to active as needed'],
	['~1 Ko RAM par slot ; ne pas dépasser 5', '~1 KB RAM per slot; do not exceed 5'],
	['prudent avec 4 périphériques + câbles longs', 'conservative setting for 4 devices and long cables'],
	['---------- Radar mmWave HLK-LD2410C ----------', '---------- HLK-LD2410C mmWave radar ----------'],
	['---------- I2S : micro INMP441 -> niveau sonore ----------', '---------- I2S: INMP441 microphone -> sound level ----------'],
	['broche L/R de l\'INMP441 reliée à GND', 'INMP441 L/R pin tied to GND'],
	['INMP441 : 24 bits dans une trame 32 bits', 'INMP441: 24 bits in a 32-bit frame'],
	['---- LD2410 : distances et énergies ----', '---- LD2410: distances and energy levels ----'],
	['---- BME280 : température / humidité / pression (loin de la chaleur de l\'ESP32) ----', '---- BME280: temperature / humidity / pressure (away from ESP32 heat) ----'],
	['---- SCD41 : CO2 (compensé avec la pression du BME280) ----', '---- SCD41: CO2 (pressure compensation from BME280) ----'],
	['SCD41 uniquement (mesure /30 s, moins d\'auto-échauffement)', 'SCD41 only (one reading every 30 s, less self-heating)'],
	['nécessite un air frais (~400 ppm) régulier ; sinon false + calibration manuelle', 'needs regular fresh air (~400 ppm); otherwise use false and calibrate manually'],
	['---- BH1750 : luminosité ----', '---- BH1750: light level ----'],
	['0x5C si ADDR relié à 3V3', '0x5C if ADDR is tied to 3V3'],
	['---- Niveau sonore (relatif dBFS -> dB SPL approx. par offset) ----', '---- Sound level (relative dBFS -> approx. dB SPL using offset) ----'],
	['démarre le micro automatiquement', 'start the microphone automatically'],
	['~1 valeur / 30 s', '~1 reading / 30 s'],
	['PMS5003 (option) : à inclure uniquement dans le fichier des pièces qui ont le capteur :', 'Optional PMS5003: include only in room files where the sensor is installed:'],
	['ESP TX -> PMS RX (broche 4, 3.3 V) ; requis pour update_interval > 30 s', 'ESP TX -> PMS RX (pin 4, 3.3 V); required for update_interval > 30 s'],
	['ESP RX <- PMS TX (broche 5, 3.3 V)', 'ESP RX <- PMS TX (pin 5, 3.3 V)'],
	['PMS5003 = type PMSX003 (PMS5003T/S/ST = variantes)', 'PMS5003 = type PMSX003 (PMS5003T/S/ST = variants)'],
	['>30 s + tx_pin => ventilateur coupé entre mesures ; >=120 s prolonge la vie du laser', '>30 s + tx_pin => fan off between readings; >=120 s extends laser life'],
	['secrets FACTICES pour validation uniquement — remplacer par les vraies valeurs (ne pas commiter)', 'DUMMY secrets for validation only — replace with actual values locally (do not commit)'],
	['générer avec openssl rand -base64 32', 'generate with openssl rand -base64 32'],
	['Ultrasons : distances depuis la face du capteur', 'Ultrasonic: distances from the sensor face'],
	['Sonde immergée : plage, puis hauteurs au-dessus du fond', 'Submerged probe: range, then heights above the bottom'],
	['Alerte piles : 4500 pour des alcalines, 4200 pour des AA rechargeables', 'Battery alert: 4500 for alkaline cells, 4200 for rechargeable AA']
]);

const labels = new Map([
	['Multicapteur ${friendly_room}', 'Multisensor ${friendly_room}'],
	['Présence', 'Presence'], ['Mouvement', 'Motion'], ['Présence statique', 'Stationary presence'],
	['Distance mouvement', 'Moving target distance'], ['Distance statique', 'Stationary target distance'],
	['Énergie mouvement', 'Moving target energy'], ['Énergie statique', 'Stationary target energy'],
	['Distance détection', 'Detection distance'], ['Température', 'Temperature'], ['Pression', 'Pressure'],
	['Humidité', 'Humidity'], ['Température SCD41', 'SCD41 temperature'], ['Humidité SCD41', 'SCD41 humidity'],
	['Luminosité', 'Light level'], ['Niveau sonore moyen', 'Average sound level'], ['Niveau sonore crête', 'Peak sound level'],
	['Signal WiFi', 'Wi-Fi signal'], ['Heap libre', 'Free heap'], ['Plus gros bloc heap', 'Largest heap block'],
	['Adresse IP', 'IP address'], ['Bassin LoRa', 'LoRa pond'], ['Profil émetteur', 'Transmitter profile'],
	['Silence radio', 'Radio silence'], ['Mesure à vérifier', 'Check reading'], ['Dernier niveau bas', 'Last level low'],
	['Dernier niveau haut', 'Last level high'], ['Compteur radio', 'Radio counter'], ['Hauteur d’eau', 'Water level'],
	['Hauteur relative', 'Relative level'], ['Tension pack', 'Pack voltage'], ['RSSI LoRa', 'LoRa RSSI'], ['SNR LoRa', 'LoRa SNR'],
	['Hivernage', 'Winter mode'], ['Régler le zéro de la sonde', 'Set probe zero'], ['Diagnostic sonde', 'Probe diagnostic'],
	['Se remplit en hivernage', 'Filling during winter'], ['Eau sous la sonde', 'Water below probe'], ['Courant sonde', 'Probe current'], ['Piles à changer', 'Batteries low'],
	['Bassin · surveiller un défaut', 'Pond · monitor a fault'],
	['Silence radio, mesure à vérifier ou seuil de niveau', 'Radio silence, suspect reading or level threshold'],
	['Actions si le défaut persiste ou si la passerelle devient indisponible', 'Actions if the fault persists or the gateway becomes unavailable'],
	['Actions au retour à la normale', 'Actions on recovery']
]);

// Strings published by the receiver's lambdas.
const states: [string, string][] = [
	['"Banc", "Bassin", "Solaire", "Pression"', '"Bench", "Pond", "Solar", "Pressure"'],
	['"Convertisseur muet", "Câble coupé", "Court-circuit", "Zéro décalé", "Eau sous la sonde", "Mesure correcte"',
		'"Converter not responding", "Cut cable", "Short circuit", "Zero shifted", "Water below probe", "Reading OK"'],
	['"Mesure correcte" : "Aucun écho"', '"Reading OK" : "No echo"'],
	['zero refuse : hivernage actif et sonde a sec obligatoires', 'zero rejected: winter mode and a dry probe are required']
];

export function englishYaml(source: string) {
	return states.reduce((text, [fr, en]) => text.replace(fr, en), source)
		.replace(/# (.+)$/gm, (original, comment: string) => comments.has(comment) ? `# ${comments.get(comment)}` : original)
		.replace(/^([ \t]*(?:friendly_)?name: )("?)([^"\n]+)\2$/gm, (original, key, quote, name) =>
			labels.has(name) ? `${key}${quote}${labels.get(name)}${quote}` : original)
		.replace('friendly_room: "Salon"', 'friendly_room: "Living room"')
		.replace('wifi_ssid: "MonReseau"', 'wifi_ssid: "ExampleNetwork"')
		.replace('wifi_password: "motdepasse-factice"', 'wifi_password: "example-password"')
		.replace('REMPLACER_PAR_UNE_CLE_BASE64_32_OCTETS', 'REPLACE_WITH_A_BASE64_32_BYTE_KEY');
}
