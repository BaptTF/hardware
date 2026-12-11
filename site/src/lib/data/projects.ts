export type ProjectStatus = 'idea' | 'design' | 'prototype' | 'deployed' | 'archived';

export interface ProjectSummary {
	slug: string;
	title: string;
	shortTitle: string;
	status: ProjectStatus;
	platform: string;
	integration: string;
	location: string;
	budgetSummary: string;
	description: string;
	highlights: string[];
	href: string;
}

export const PROJECTS: ProjectSummary[] = [
	{
		slug: 'multicapteur-esp32',
		title: 'Multicapteur ESP32 par pièce',
		shortTitle: 'Multicapteur ESP32',
		status: 'design',
		platform: 'ESP32-WROOM-32 DevKit V1 · ESPHome (esp-idf)',
		integration: 'Home Assistant + Proxy Bluetooth actif',
		location: 'Intérieur (1 unité par pièce)',
		budgetSummary: '~58,8 $ CA (base · 50,3 $ Welcome Deal) · ~79 $ CA (+ PMS5003)',
		description:
			'Capteur d’ambiance complet sur secteur 5 V USB : présence mmWave (LD2410C), température/humidité/pression (BME280), CO2 (SCD41), luminosité (BH1750), niveau sonore (INMP441), particules fines en option (PMS5003) et proxy BLE actif.',
		highlights: [
			'Validé & compilé ESPHome 2026.11.2 (RAM 56,5 %, Flash 67,8 %)',
			'6 capteurs + proxy Bluetooth sur une seule carte 38 broches',
			'Alimentation USB 5 V certifiée (jamais de 120 V exposé)'
		],
		href: '/projets/multicapteur-esp32'
	},
	{
		slug: 'niveau-bassin',
		title: 'Niveau d’eau du bassin — LoRa solaire',
		shortTitle: 'Niveau Bassin',
		status: 'idea',
		platform: 'ESP32-S3 + LoRa 868 MHz (SX1262)',
		integration: 'Home Assistant (homeassistant, Pi 4)',
		location: 'Alpes du Sud · 209 m, +26,7 m',
		budgetSummary: '~130 € (sans solaire) · ~143 € (solaire + A02YYUW)',
		description:
			'Mesure autonome du niveau d’eau du bassin en amont de la maison (209 m, pente +26,7 m, zone boisée) via LoRa P2P 868 MHz et sonde ultrasons étanche IP67 A02YYUW, relayée vers Home Assistant par un récepteur ESPHome.',
		highlights: [
			'Profil IGN RGE ALTI + orthophoto + ensoleillement PVGIS',
			'Liaison LoRa SX1262 SF9–10 (~10–30 dB de marge estimée)',
			'Option sans solaire (2×18650 > 1 an @ 15 min) sans risque gel Li-ion'
		],
		href: '/projets/niveau-bassin'
	}
];

export interface BomItem {
	id: string;
	name: string;
	role: string;
	url?: string;
	price: number | null;
	priceNote?: string;
	qty: number;
	status: 'verified' | 'unverified' | 'optional' | 'warning';
	statusLabel: string;
	category: 'base' | 'pms' | 'accessory';
	warning?: string;
}

export const MULTICAPTEUR_BOM: BomItem[] = [
	{
		id: 'mc-esp32',
		name: 'ESP32-WROOM-32D DevKitC 38 broches (CP2102, USB-C)',
		role: 'Microcontrôleur Wi-Fi + BLE (variante 32D Type-C/1pcs)',
		url: 'https://www.aliexpress.com/item/1005007820190456.html',
		price: 7.02,
		priceNote: 'vrai prix panier Choice (20k+ vendus, 4,8★)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base'
	},
	{
		id: 'mc-scd41',
		name: 'Sensirion SCD41 (variante « SCD41 module »)',
		role: 'CO2 photoacoustique + T/H (I2C 0x62, mode low_power_periodic)',
		url: 'https://www.aliexpress.com/item/1005004251901089.html',
		price: 27.18,
		priceNote: 'prix panier standard (18,66 $ si Welcome Deal appliqué ici)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base',
		warning: 'Bien sélectionner la variante « SCD41 module » (pas SCD40 ni puce nue).'
	},
	{
		id: 'mc-ld2410c',
		name: 'HLK-LD2410C (radar mmWave 24 GHz)',
		role: 'Présence statique & mouvement (UART 256000 bauds, broches 2,54 mm)',
		url: 'https://www.aliexpress.com/item/1005007198006311.html',
		price: 7.53,
		priceNote: 'vrai prix panier Choice (variante HLK-LD2410C)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base',
		warning:
			'Prendre la variante HLK-LD2410C (broches 2,54 mm compatibles Dupont), pas le LD2410B (1,27 mm nécessitant un câble spécial).'
	},
	{
		id: 'mc-bme280',
		name: 'Module GY-BME280-3.3V (I2C)',
		role: 'Température, humidité et pression (compense le SCD41)',
		url: 'https://www.aliexpress.com/item/1005007046158154.html',
		price: 10.58,
		priceNote: 'vrai prix panier Choice (fiche dédiée BME280, 4,7★)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base',
		warning:
			'Sélectionner GY-BME280-3.3V (pas 5 V). Si ESPHome logue « Wrong chip ID or no response » alors que 0x76 est détecté, c’est un BMP280 (sans humidité).'
	},
	{
		id: 'mc-bh1750',
		name: 'BH1750 (module GY-302)',
		role: 'Luminosité en lux (I2C 0x23)',
		url: 'https://www.aliexpress.com/item/1005010446317363.html',
		price: 2.79,
		priceNote: 'vrai prix panier Choice (GY-302 1PCS)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base'
	},
	{
		id: 'mc-inmp441',
		name: 'Microphone MEMS I2S INMP441',
		role: 'Niveau sonore RMS / crête (dB SPL approx.)',
		url: 'https://www.aliexpress.com/item/1005009706170677.html',
		price: 3.69,
		priceNote: 'vrai prix panier Choice (1k+ vendus, 4,9★)',
		qty: 1,
		status: 'verified',
		statusLabel: 'Vérifié panier Choice',
		category: 'base'
	},
	{
		id: 'mc-pms5003',
		name: 'Plantower PMS5003 (option particules fines)',
		role: 'PM1.0 / PM2.5 / PM10 (UART 9600, 5 V, logique 3,3 V)',
		url: 'https://www.aliexpress.com/item/32944660534.html',
		price: 20.58,
		priceNote: 'liste seulement · vérifier que le câble adaptateur 1,25 mm est inclus',
		qty: 1,
		status: 'optional',
		statusLabel: 'Option · Non vérifié',
		category: 'pms',
		warning:
			'Connecteur 1,25 mm 8 broches : vérifier câble inclus et repérer les broches 1/2/4/5 par position (les couleurs de fils varient). Intervalle ≥ 120 s + TX pour couper le ventilateur (laser ~8000 h).'
	},
	{
		id: 'mc-psu',
		name: 'Chargeur USB 5 V certifié CSA/UL (≥ 2 A) + câble USB-C data',
		role: 'Alimentation sûre (conso estimée 0,45–0,5 A / ~2,5 W)',
		price: null,
		priceNote: 'À acheter localement ou réutiliser un bloc certifié',
		qty: 1,
		status: 'warning',
		statusLabel: 'Indispensable · certifié',
		category: 'accessory',
		warning: 'Jamais de 120 V exposé. Ne pas utiliser de HLK-PM01 (600 mA max, trop juste).'
	},
	{
		id: 'mc-dupont-box',
		name: 'Assortiment Dupont (M-M + M-F + F-F), condensateur 100–470 µF & boîtier',
		role: 'Câblage breadboard/protoboard + découplage rail 3,3 V + séparation thermique 5–10 cm',
		price: null,
		priceNote: 'Voir page Outillage (un pack F-F seul ne suffit pas sur breadboard)',
		qty: 1,
		status: 'optional',
		statusLabel: 'Accessoire',
		category: 'accessory',
		warning:
			'Prévoir un condensateur électrolytique 100–470 µF (≥ 6,3 V) sur 3V3/GND pour absorber les pics simultanés Wi-Fi + SCD41 (~200 mA).'
	}
];

export interface PinRow {
	moduleId: string;
	moduleName: string;
	bus: 'UART2' | 'I2C' | 'I2S' | 'UART1' | 'PWR';
	modulePin: string;
	espPin: string;
	voltage: string;
	notes: string;
	optional?: boolean;
}

export const MULTICAPTEUR_PINS: PinRow[] = [
	{
		moduleId: 'ld2410c',
		moduleName: 'LD2410C',
		bus: 'UART2',
		modulePin: 'VCC',
		espPin: '5V (VIN)',
		voltage: '5 V',
		notes: '~80 mA'
	},
	{
		moduleId: 'ld2410c',
		moduleName: 'LD2410C',
		bus: 'UART2',
		modulePin: 'GND',
		espPin: 'GND',
		voltage: 'GND',
		notes: ''
	},
	{
		moduleId: 'ld2410c',
		moduleName: 'LD2410C',
		bus: 'UART2',
		modulePin: 'TX →',
		espPin: 'GPIO16 (RX2)',
		voltage: '3,3 V logique',
		notes: '256000 bauds, 8N1'
	},
	{
		moduleId: 'ld2410c',
		moduleName: 'LD2410C',
		bus: 'UART2',
		modulePin: 'RX ←',
		espPin: 'GPIO17 (TX2)',
		voltage: '3,3 V logique',
		notes: '256000 bauds, 8N1'
	},
	{
		moduleId: 'bme280',
		moduleName: 'BME280',
		bus: 'I2C',
		modulePin: 'VIN / GND',
		espPin: '3V3 / GND',
		voltage: '3,3 V',
		notes: 'Déporter ≥ 5–10 cm (chaleur)'
	},
	{
		moduleId: 'bme280',
		moduleName: 'BME280',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: '3,3 V',
		notes: 'I2C 0x76 (0x77 si SDO=3V3)'
	},
	{
		moduleId: 'scd41',
		moduleName: 'SCD41',
		bus: 'I2C',
		modulePin: 'VIN / GND',
		espPin: '3V3 / GND',
		voltage: '3,3 V',
		notes: 'Déporter ≥ 5–10 cm + circulation d’air'
	},
	{
		moduleId: 'scd41',
		moduleName: 'SCD41',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: '3,3 V',
		notes: 'I2C 0x62 (bus partagé 100 kHz)'
	},
	{
		moduleId: 'bh1750',
		moduleName: 'BH1750 (GY-302)',
		bus: 'I2C',
		modulePin: 'VCC / GND',
		espPin: '3V3 / GND',
		voltage: '3,3 V',
		notes: 'Face à la lumière ambiante'
	},
	{
		moduleId: 'bh1750',
		moduleName: 'BH1750 (GY-302)',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: '3,3 V',
		notes: 'I2C 0x23 (ADDR libre ou GND)'
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'VDD / GND',
		espPin: '3V3 / GND',
		voltage: '3,3 V',
		notes: 'Trou de micro dégagé'
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'L/R',
		espPin: 'GND',
		voltage: 'GND',
		notes: 'Sélectionne le canal gauche'
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'WS / SCK / SD',
		espPin: 'GPIO25 / GPIO32 / GPIO33',
		voltage: '3,3 V',
		notes: 'I2S 16 kHz / 32 bits'
	},
	{
		moduleId: 'pms5003',
		moduleName: 'PMS5003 (option)',
		bus: 'UART1',
		modulePin: '1 VCC / 2 GND',
		espPin: '5V / GND',
		voltage: '5 V',
		notes: '~100 mA actif',
		optional: true
	},
	{
		moduleId: 'pms5003',
		moduleName: 'PMS5003 (option)',
		bus: 'UART1',
		modulePin: '4 RX ← / 5 TX →',
		espPin: 'GPIO14 (TX) / GPIO27 (RX)',
		voltage: '3,3 V logique',
		notes: '9600 bauds · TX requis pour couper le ventilateur',
		optional: true
	},
	{
		moduleId: 'pms5003',
		moduleName: 'PMS5003 (option)',
		bus: 'UART1',
		modulePin: '3 SET / 6 RESET',
		espPin: 'Non connectés',
		voltage: '—',
		notes: 'Pull-up internes sur le module',
		optional: true
	}
];


export interface TutorialTroubleshoot {
	problem: string;
	fix: string;
}

export interface TutorialStep {
	id: string;
	number: number;
	title: string;
	duration: string;
	summary: string;
	details: string[];
	phase?: string;
	needs?: string[];
	check?: string[];
	troubleshooting?: TutorialTroubleshoot[];
	command?: string;
	warning?: string;
}

const MC_SENSOR_RULE =
	'USB débranché → câbler → rebrancher → `esphome logs salon.yaml` (le fichier de la pièce en cours) → vérifier dans les logs et dans Home Assistant.';

export const MULTICAPTEUR_TUTORIAL: TutorialStep[] = [
	{
		id: 'mc-tuto-01',
		number: 1,
		phase: 'Préparation',
		title: 'Vérifier les pièces reçues et repérer les broches',
		duration: '10 min',
		summary: 'S’assurer d’avoir les bonnes variantes et savoir lire les inscriptions de l’ESP32.',
		needs: ['Tous les colis AliExpress', 'Le câble USB-A → USB-C (Dollarama) et le chargeur 5 V 2 A'],
		details: [
			'Vérifier les variantes : BME280 marqué **3.3V**, radar **LD2410C** (broches 2,54 mm), SCD41 sur petit module (pas une puce nue).',
			'Sur l’ESP32, repérer les inscriptions **3V3**, **GND**, **5V** (parfois **VIN**) et les GPIO utilisés : 14, 16, 17, 21, 22, 25, 27, 32, 33 (notés `G21`, `IO21` ou `D21` selon la carte).',
			'Toujours câbler d’après l’inscription imprimée sur la carte, jamais d’après la position sur un schéma : l’ordre des broches change selon les modèles.',
			'Photographier le dessus et le dessous de chaque module : les inscriptions sont plus dures à lire une fois les barrettes soudées.'
		],
		check: ['Chaque module a ses inscriptions lisibles et ses barrettes mâles dans le sachet.']
	},
	{
		id: 'mc-tuto-02',
		number: 2,
		phase: 'Préparation',
		title: 'Souder les barrettes au Fab Lab',
		duration: '45–60 min sur place',
		summary: 'Souder les broches des petits modules pour pouvoir les enficher sur la breadboard.',
		needs: [
			'Les modules + leurs barrettes, la breadboard (sert de gabarit), les photos de l’étape 1',
			'Sur place : fer à souder, étain, multimètre (voir les Fab Labs dans `outils.md`)'
		],
		details: [
			'À souder : BME280, SCD41, BH1750, INMP441. L’ESP32 et le LD2410C seulement si leurs broches ne sont pas déjà soudées.',
			'Astuce gabarit : enfoncer la barrette (côté long) dans la breadboard, poser le module dessus, puis souder. Les broches restent droites et alignées.',
			'Souder d’abord une broche à chaque extrémité, vérifier que le module est bien à plat, puis souder les autres.',
			'Bonne soudure = petit cône brillant qui enrobe la broche et la pastille. Boule terne ou étain qui touche la broche voisine = à refaire.',
			'INMP441 : ne pas boucher le petit trou du micro avec l’étain.'
		],
		check: ['Multimètre en mode continuité : **aucun bip** entre VCC/VIN et GND de chaque module.'],
		troubleshooting: [
			{
				problem: 'Bip entre VCC et GND',
				fix: 'Pont d’étain entre deux broches : réchauffer et retirer l’excédent avec de la tresse à dessouder.'
			}
		],
		warning: 'Aucun module sous tension pendant la soudure.'
	},
	{
		id: 'mc-tuto-03',
		number: 3,
		phase: 'Préparation',
		title: 'Installer ESPHome et préparer les fichiers',
		duration: '15 min',
		summary: 'Créer les secrets et un petit fichier par pièce qui reprend la config commune.',
		needs: ['Ordinateur avec le repo `hardware` cloné', 'Nom et mot de passe du Wi-Fi'],
		details: [
			'Installer ESPHome ≥ 2026.11 : `uv tool install esphome` (ou `nix-shell -p esphome` sous NixOS).',
			'Linux : ajouter ton utilisateur au groupe `dialout` puis te reconnecter, sinon le port USB est refusé.',
			'Lancer le bloc ci-dessous : il crée `secrets.yaml` (ignoré par git, jamais écrasé s’il existe déjà), affiche une clé API et crée `salon.yaml`.',
			'Ouvrir `secrets.yaml` et remplir `wifi_ssid`, `wifi_password`, et `api_key` avec la clé affichée.',
			'Le Wi-Fi doit être en **2,4 GHz** : l’ESP32 ne voit pas les réseaux 5 GHz.',
			'`salon.yaml` fixe le nom de la pièce et inclut `multicapteur.yaml`. Tous les flashs et mises à jour de cette unité passent par ce fichier.',
			'Une fois `secrets.yaml` rempli, lancer `esphome config salon.yaml`.'
		],
		command: `cd projects/multicapteur-esp32/firmware
cp -n secrets.yaml.example secrets.yaml
openssl rand -base64 32        # clé à coller dans api_key

cat > salon.yaml <<'YAML'
substitutions:
  room: salon
  friendly_room: "Salon"

packages:
  multicapteur: !include multicapteur.yaml
YAML`,
		check: ['`esphome config salon.yaml` affiche `name: multicapteur-salon` et se termine par `Configuration is valid!`.']
	},
	{
		id: 'mc-tuto-04',
		number: 4,
		phase: 'Carte seule',
		title: 'Premier flash : ESP32 seul, aucun capteur branché',
		duration: '15–20 min',
		summary: 'Valider la carte, le câble, le Wi-Fi et le firmware avant de câbler quoi que ce soit.',
		details: [
			'Brancher l’ESP32 **seul** à l’ordinateur avec le câble USB-C (câble data).',
			'Lancer `esphome run salon.yaml` et choisir le port série (`/dev/ttyUSB0` en général).',
			'La première compilation télécharge la chaîne esp-idf : compter plusieurs minutes.',
			'Après le flash, les logs défilent. `Ctrl+C` quitte les logs, l’ESP32 continue de tourner.'
		],
		command: `esphome run salon.yaml`,
		check: [
			'Les logs montrent la connexion Wi-Fi et une adresse IP (noter l’IP).',
			'`Results from bus scan:` suivi de `Found no devices` : normal, rien n’est branché.',
			'Des erreurs pour BME280, SCD41, BH1750 ou LD2410 sont normales à cette étape.'
		],
		troubleshooting: [
			{
				problem: 'Aucun port série proposé',
				fix: 'Câble « charge seule » : en essayer un autre. Vérifier `ls /dev/ttyUSB*` et le groupe `dialout`.'
			},
			{
				problem: 'Bloqué sur `Connecting....`',
				fix: 'Maintenir le bouton **BOOT** de l’ESP32 au début du flash, relâcher quand l’écriture démarre.'
			},
			{
				problem: 'Le Wi-Fi ne se connecte pas',
				fix: 'Vérifier SSID et mot de passe dans `secrets.yaml` et que le réseau est en 2,4 GHz.'
			}
		]
	},
	{
		id: 'mc-tuto-05',
		number: 5,
		phase: 'Carte seule',
		title: 'Ajouter l’appareil dans Home Assistant',
		duration: '5 min',
		summary: 'L’adopter maintenant permet de voir chaque capteur apparaître au fur et à mesure du câblage.',
		details: [
			'Home Assistant → Paramètres → Appareils et services : accepter `multicapteur-salon` découvert par ESPHome et coller `api_key`.',
			'S’il n’est pas découvert : Ajouter une intégration → ESPHome → IP notée à l’étape 4, port `6053`.'
		],
		check: [
			'L’appareil **Multicapteur Salon** est en ligne avec Signal WiFi, Uptime et Heap libre.',
			'Les autres capteurs sont « Inconnu » ou « Indisponible » : normal, ils ne sont pas encore câblés.'
		]
	},
	{
		id: 'mc-tuto-06',
		number: 6,
		phase: 'Capteurs un par un',
		title: 'Préparer la breadboard : rails 3,3 V, 5 V et GND',
		duration: '10 min',
		summary: 'Distribuer les alimentations une fois pour toutes avant d’ajouter les capteurs.',
		details: [
			'L’ESP32 38 broches est trop large pour la breadboard : le poser à côté et relier ses broches à la breadboard avec des câbles Dupont **femelle → mâle**.',
			'Une couleur par usage et s’y tenir : par exemple rouge = 3V3, orange = 5V, noir = GND.',
			'Rail **+ du haut = 3V3** (broche 3V3 de l’ESP32). Rail **+ du bas = 5V** (broche 5V/VIN). Les deux rails **−** sur GND, reliés entre eux.',
			'Marquer le rail 5 V (ruban adhésif « 5V ») pour ne jamais y brancher un capteur 3,3 V.',
			'Condensateur 100–470 µF entre rail 3V3 et GND : patte courte / bande « − » côté GND.'
		],
		check: [
			'Si un multimètre est disponible : USB branché, ≈ 3,3 V entre rail 3V3 et GND, ≈ 5 V entre rail 5V et GND.',
			'L’ESP32 démarre toujours normalement (LED allumée, appareil en ligne dans Home Assistant).'
		],
		warning: 'Un condensateur électrolytique monté à l’envers chauffe et peut éclater : bande « − » vers GND.'
	},
	{
		id: 'mc-tuto-07',
		number: 7,
		phase: 'Capteurs un par un',
		title: 'BH1750 (luminosité) : valider le bus I2C',
		duration: '10 min',
		summary: `Le capteur le plus simple, pour vérifier SDA/SCL. Méthode pour chaque capteur : ${MC_SENSOR_RULE}`,
		details: [
			'VCC → rail 3V3, GND → GND, SDA → GPIO21, SCL → GPIO22. ADDR non connecté.',
			'SDA et SCL forment le bus I2C partagé : les capteurs suivants se branchent sur les mêmes GPIO21/22 (même rangée de breadboard).'
		],
		command: `esphome logs salon.yaml`,
		check: [
			'Logs : `Found device at address 0x23`.',
			'Home Assistant : Luminosité baisse quand tu caches le capteur avec la main.'
		],
		troubleshooting: [
			{ problem: '`Found no devices`', fix: 'SDA/SCL inversés ou sur le mauvais GPIO, ou VCC pas sur 3V3.' },
			{ problem: 'Adresse `0x5C` au lieu de `0x23`', fix: 'ADDR est relié à 3V3 : le laisser libre.' }
		]
	},
	{
		id: 'mc-tuto-08',
		number: 8,
		phase: 'Capteurs un par un',
		title: 'BME280 (température, humidité, pression)',
		duration: '10 min',
		summary: MC_SENSOR_RULE,
		details: [
			'VIN → rail 3V3, GND → GND, SDA → GPIO21, SCL → GPIO22.',
			'Module 6 broches : laisser CSB et SDO non connectés.'
		],
		check: [
			'Logs : `0x76` apparaît dans le scan, en plus de `0x23`.',
			'Home Assistant : Température, Humidité et Pression ont des valeurs ; souffler dessus fait monter l’humidité.'
		],
		troubleshooting: [
			{
				problem: '`0x76` dans le scan mais `Wrong chip ID or no response` pour le BME280',
				fix: 'C’est un BMP280 (pas d’humidité) : réclamer au vendeur et le remplacer par un vrai BME280. Ne pas modifier `multicapteur.yaml`, il est partagé par toutes les pièces.'
			},
			{
				problem: 'Le scan affiche `0x77`',
				fix: 'Ajouter `bme280_address: "0x77"` sous `substitutions:` dans `salon.yaml` (cette pièce seulement), puis `esphome run salon.yaml`.'
			}
		]
	},
	{
		id: 'mc-tuto-09',
		number: 9,
		phase: 'Capteurs un par un',
		title: 'SCD41 (CO2)',
		duration: '10 min + 2 min d’attente',
		summary: MC_SENSOR_RULE,
		details: ['VIN/VCC → rail 3V3, GND → GND, SDA → GPIO21, SCL → GPIO22.'],
		check: [
			'Logs : `0x62` apparaît dans le scan, avec `0x23` et `0x76`.',
			'Home Assistant : CO2 apparaît après environ 1 min (une mesure toutes les 30 s), typiquement 400–1000 ppm.',
			'Souffler doucement dessus : le CO2 monte nettement à la mesure suivante.'
		],
		troubleshooting: [
			{ problem: 'Pas de `0x62`', fix: 'Revoir les 4 fils du SCD41.' },
			{
				problem: 'L’ESP32 redémarre (Uptime revient à 0)',
				fix: 'Vérifier le condensateur de l’étape 6 et raccourcir les fils I2C (≤ 15 cm).'
			}
		]
	},
	{
		id: 'mc-tuto-10',
		number: 10,
		phase: 'Capteurs un par un',
		title: 'INMP441 (niveau sonore)',
		duration: '10 min',
		summary: MC_SENSOR_RULE,
		details: [
			'VDD → rail 3V3, GND → GND, **L/R → GND** (obligatoire).',
			'WS → GPIO25, SCK → GPIO32, SD → GPIO33.'
		],
		check: [
			'Home Assistant : Niveau sonore moyen et crête se mettent à jour toutes les ~30 s.',
			'Taper dans les mains près du micro : la crête suivante monte nettement.'
		],
		troubleshooting: [
			{
				problem: 'Valeur figée ou très basse',
				fix: 'L/R pas relié à GND, SD et SCK inversés, ou trou du micro bouché.'
			}
		]
	},
	{
		id: 'mc-tuto-11',
		number: 11,
		phase: 'Capteurs un par un',
		title: 'LD2410C (présence) : sur le rail 5 V',
		duration: '10 min',
		summary: MC_SENSOR_RULE,
		details: [
			'VCC → rail **5V**, GND → GND.',
			'TX et RX se croisent : **TX du radar → GPIO16**, **RX du radar → GPIO17**. OUT non connecté.',
			'Orienter le radar vers la pièce, rien de métallique devant.'
		],
		check: [
			'Home Assistant : Présence s’active quand tu es devant le radar et se désactive quelques secondes après ton départ.',
			'Distance détection varie quand tu t’approches ou t’éloignes.'
		],
		troubleshooting: [
			{ problem: 'Aucune donnée du radar', fix: 'TX/RX non croisés : inverser les fils sur GPIO16 et GPIO17.' },
			{
				problem: 'Présence toujours détectée',
				fix: 'Ventilateur, rideau ou pièce voisine dans le champ : régler à l’étape 14.'
			}
		],
		warning: 'Seuls le LD2410C et le PMS5003 vont sur le 5 V. Du 5 V sur SCD41, BME280, BH1750 ou INMP441 les détruit.'
	},
	{
		id: 'mc-tuto-12',
		number: 12,
		phase: 'Capteurs un par un',
		title: 'PMS5003 (particules fines, option)',
		duration: '15 min',
		summary: 'À faire seulement si le PMS5003 a été acheté.',
		details: [
			'Ouvrir `salon.yaml` et ajouter sous `packages:` la ligne ci-dessous, sans toucher au reste (seulement dans les pièces qui ont le capteur).',
			'Câbler par **position** sur le connecteur (les couleurs varient) : broche 1 → 5V, 2 → GND, 4 → GPIO14, 5 → GPIO27. Broches 3 et 6 non connectées.',
			'Reflasher avec `esphome run salon.yaml` : la mise à jour passe par le Wi-Fi (OTA), plus besoin du câble USB vers l’ordinateur.'
		],
		command: `# salon.yaml : ajouter cette ligne sous packages: (ne rien supprimer d’autre)
  pms5003: !include pms5003.yaml`,
		check: ['Le ventilateur tourne ~30 s toutes les 2 min ; PM1.0, PM2.5 et PM10 apparaissent dans Home Assistant.']
	},
	{
		id: 'mc-tuto-13',
		number: 13,
		phase: 'Finalisation',
		title: 'Test d’endurance de 24 h',
		duration: '24 h',
		summary: 'Vérifier que Bluetooth + micro + Wi-Fi tiennent dans la RAM sur la durée.',
		details: [
			'Laisser tourner tout le montage sur le chargeur 5 V 2 A définitif.',
			'Suivre dans Home Assistant l’historique de Uptime et de Heap libre.'
		],
		check: ['Uptime n’est jamais retombé à 0 et Heap libre reste stable.'],
		troubleshooting: [
			{
				problem: 'Redémarrages ou Heap libre qui baisse',
				fix: 'Réduire `connection_slots` (3 → 2 → 1) dans `multicapteur.yaml`. En dernier recours : ESP32-S3 (voir section Carte).'
			}
		]
	},
	{
		id: 'mc-tuto-14',
		number: 14,
		phase: 'Finalisation',
		title: 'Calibrer température, CO2, son et radar',
		duration: '1 h + 1 semaine d’observation',
		summary: 'Ajuster les réglages pièce par pièce dans `salon.yaml`, puis reflasher en OTA.',
		details: [
			'Température : après 1 h en position finale, comparer « Température SCD41 » à un thermomètre fiable et ajuster `scd_temp_offset` (défaut `4.0`).',
			'Son : comparer avec un sonomètre ou une appli calibrée, pièce calme puis bruyante, et ajuster `spl_offset` (défaut `120.0`).',
			'Ajouter ces deux réglages sous `substitutions:` dans `salon.yaml`, à côté des lignes existantes (ex. `bme280_address`) : ils remplacent ceux de `multicapteur.yaml` pour cette pièce seulement.',
			'CO2 : la calibration automatique a besoin d’air extérieur au moins une fois par semaine (fenêtre ouverte 10 min). Sinon passer `automatic_self_calibration: false`.',
			'Radar : si la présence est détectée à travers une cloison, décommenter et réduire `max_move_distance` / `max_still_distance` dans `multicapteur.yaml` (s’applique à toutes les pièces au prochain flash de chacune).'
		],
		command: `# salon.yaml : ajouter ces lignes sous substitutions: (valeurs d’exemple, ne rien supprimer d’autre)
  scd_temp_offset: "3.5"
  spl_offset: "118.0"`
	},
	{
		id: 'mc-tuto-15',
		number: 15,
		phase: 'Finalisation',
		title: 'Mise en boîtier et installation',
		duration: '30–60 min',
		summary: 'Placer chaque capteur là où il mesure juste, sans chaleur parasite.',
		details: [
			'BME280 et SCD41 au bout de fils de 5–10 cm, dans une zone aérée, loin de l’ESP32, du LD2410C et du PMS5003 (ils chauffent).',
			'LD2410C face à la pièce, derrière du plastique fin (PLA/PETG), jamais derrière du métal.',
			'BH1750 face à la lumière ambiante ; trou du micro INMP441 dégagé.',
			'Alimentation : uniquement le chargeur USB 5 V certifié. Les mises à jour suivantes se font en OTA (`esphome run salon.yaml`).'
		],
		check: ['Après 1 h dans le boîtier, les valeurs restent cohérentes avec celles de la breadboard (refaire l’étape 14 si la température a dérivé).']
	},
	{
		id: 'mc-tuto-16',
		number: 16,
		phase: 'Finalisation',
		title: 'Unité suivante (autre pièce)',
		duration: '15 min + montage',
		summary: 'Chaque pièce a son propre fichier et donc son propre nom dans Home Assistant.',
		details: [
			'Créer `chambre.yaml` avec le bloc ci-dessous (repartir de zéro : les réglages de calibration de `salon.yaml` ne valent que pour le salon).',
			'Vérifier : `esphome config chambre.yaml` doit afficher `name: multicapteur-chambre`.',
			'Brancher le nouvel ESP32 seul en USB et lancer `esphome run chambre.yaml`.',
			'Refaire les étapes 5 à 15 en remplaçant `salon.yaml` par `chambre.yaml` dans **toutes** les commandes (sinon les logs et les mises à jour visent l’unité du salon).',
			'Ne jamais flasher deux unités avec le même fichier : elles auraient le même nom et se remplaceraient dans Home Assistant.'
		],
		command: `cat > chambre.yaml <<'YAML'
substitutions:
  room: chambre
  friendly_room: "Chambre"

packages:
  multicapteur: !include multicapteur.yaml
YAML`,
		check: ['`esphome config chambre.yaml` affiche `name: multicapteur-chambre`, et une entité « Multicapteur Chambre » distincte apparaît dans Home Assistant.']
	}
];

export type BassinScenarioId = 'C' | 'A2' | 'A1' | 'B';

export interface BassinScenario {
	id: BassinScenarioId;
	name: string;
	badge?: string;
	summary: string;
	pros: string[];
	cons: string[];
}

export const BASSIN_SCENARIOS: BassinScenario[] = [
	{
		id: 'C',
		name: 'Scénario C — Sans solaire (2×18650)',
		badge: 'Recommandé simple',
		summary: 'LoRa P2P 868 MHz + A02YYUW IP67 + pack 18650 (pas de panneau ni chargeur MPPT).',
		pros: [
			'Zéro risque de charge Li-ion sous 0 °C en hiver à 736 m',
			'Autonomie > 1 an à 1 mesure / 15 min (~4,1 mAh/j) sur 2×18650 en parallèle',
			'A02YYUW alimentable directement sur la broche commutée Vext (3,3 V) de la Heltec V3'
		],
		cons: ['Recharge manuelle des accus 1 fois par an']
	},
	{
		id: 'A2',
		name: 'Scénario A2 — Solaire + A02YYUW',
		badge: 'Recommandé solaire',
		summary: 'LoRa P2P 868 MHz + A02YYUW IP67 + panneau 5 W 6 V + CN3791 + 18650.',
		pros: [
			'Autonome toute l’année (PVGIS : 4,0 kWh/m²/j min. en décembre)',
			'Capteur A02YYUW étanche IP67 fiable et sans contact (zone aveugle 3 cm)'
		],
		cons: [
			'CN3791 sans coupure thermique < 0 °C : prévoir protection froid ou LiFePO4',
			'Dépend de l’ombrage réel des arbres au bord du bassin'
		]
	},
	{
		id: 'A1',
		name: 'Scénario A1 — Solaire + JSN-SR04T',
		summary: 'LoRa P2P 868 MHz + JSN-SR04T économique + boost 5 V + solaire + 18650.',
		pros: ['Capteur très bon marché (~3 €)'],
		cons: [
			'Zone aveugle ~20–25 cm',
			'Qualité variable selon les lots, nécessite 5 V (~30 mA)',
			'Même contrainte de charge < 0 °C que A2'
		]
	},
	{
		id: 'B',
		name: 'Scénario B — Sonde de pression immergée',
		summary: 'LoRa P2P 868 MHz + sonde pression 5 V (0,5–4,5 V) + ADS1115 + boost 5 V + solaire.',
		pros: ['Précision ~±0,5 % PE, insensible à la mousse/condensation de surface'],
		cons: [
			'Risque d’endommagement de la membrane par le gel',
			'Encrassement algues / dérive, scénario le plus coûteux'
		]
	}
];

export interface BassinBomItem {
	id: string;
	name: string;
	role: string;
	url?: string;
	unitPrice: number | null;
	shipping?: number;
	qtyByScenario: Partial<Record<BassinScenarioId, number>>;
	status: 'verified' | 'unverified' | 'accessory';
	notes?: string;
}

export const BASSIN_BOM: BassinBomItem[] = [
	{
		id: 'nb-heltec',
		name: 'Heltec Wireless Stick Lite V3 (ESP32-S3 + SX1262, 863–928 MHz)',
		role: '1× émetteur bassin + 1× récepteur maison (RCmall)',
		url: 'https://fr.aliexpress.com/item/1005007201660898.html',
		unitPrice: 26.99,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2 },
		status: 'verified',
		notes: 'Bien choisir la bande 863–928 MHz (EU868), pas 433 MHz. Alternative Heltec IOT Store (~41,42 € les 2 port inclus) : vérifier variante SX1262.'
	},
	{
		id: 'nb-a02yyuw',
		name: 'DFRobot A02YYUW (ultrasons IP67 UART)',
		role: 'Mesure sans contact 3–450 cm (zone aveugle 3 cm, −15 à +60 °C, 3,3–5 V)',
		url: 'https://fr.aliexpress.com/item/4000312560051.html',
		unitPrice: 25.99,
		qtyByScenario: { C: 1, A2: 1 },
		status: 'verified',
		notes: 'Compatible 3,3 V : peut être alimenté directement via la broche commutée Vext (GPIO36) de la Heltec V3 pour couper les 5 mA de veille.'
	},
	{
		id: 'nb-jsn',
		name: 'JSN-SR04T (ultrasons étanche éco)',
		role: 'Alternative économique (zone aveugle ~20–25 cm, 5 V)',
		url: 'https://fr.aliexpress.com/item/1005006320348756.html',
		unitPrice: 2.99,
		qtyByScenario: { A1: 1 },
		status: 'verified',
		notes: 'Livraison gratuite dès 10 €.'
	},
	{
		id: 'nb-pressure',
		name: 'Sonde de pression immergée 0,5–4,5 V / 5 V (1 m)',
		role: 'Mesure hydrostatique de fond de bassin',
		url: 'https://fr.aliexpress.com/item/1005005928682318.html',
		unitPrice: 46.59,
		qtyByScenario: { B: 1 },
		status: 'unverified',
		notes: 'Variante 5 V à confirmer au panier (alternative 2 m à 39,19 € : 1005005848308192).'
	},
	{
		id: 'nb-ads1115',
		name: 'Module ADC 16 bits ADS1115',
		role: 'Lecture précise de la sonde de pression analogique',
		url: 'https://fr.aliexpress.com/item/1005006861698893.html',
		unitPrice: 2.13,
		qtyByScenario: { B: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-mt3608',
		name: 'Convertisseur Boost MT3608',
		role: 'Élévateur 3,7 V → 5 V pour sonde 5 V',
		url: 'https://fr.aliexpress.com/item/1005006361814667.html',
		unitPrice: 1.0,
		qtyByScenario: { A1: 1, B: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-solar',
		name: 'Panneau solaire 5 W 6 V',
		role: 'Recharge batterie (PVGIS min. 4,0 kWh/m²/j en déc.)',
		url: 'https://fr.aliexpress.com/item/1005012370859022.html',
		unitPrice: 9.99,
		qtyByScenario: { A2: 1, A1: 1, B: 1 },
		status: 'verified'
	},
	{
		id: 'nb-cn3791',
		name: 'Chargeur solaire MPPT CN3791 (6 V)',
		role: 'Régulation charge 1S Li-ion',
		url: 'https://fr.aliexpress.com/item/1005008744020414.html',
		unitPrice: 3.19,
		qtyByScenario: { A2: 1, A1: 1, B: 1 },
		status: 'verified',
		notes: 'Attention : pas de coupure de charge < 0 °C intégrée.'
	},
	{
		id: 'nb-18650',
		name: 'Accus LiitoKala 18650 3400 mAh (lot)',
		role: 'Stockage énergie (1 cellule avec solaire, 2 cellules en parallèle pour scénario C)',
		url: 'https://fr.aliexpress.com/item/1005010576713983.html',
		unitPrice: 13.99,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'verified',
		notes: 'Vérifier le nombre de cellules incluses dans le lot à 13,99 € au panier. Alternative LiFePO4 32700 6000 mAh à 9,99 € (1005011856456378).'
	},
	{
		id: 'nb-box-ip65',
		name: 'Coffret étanche IP65 150×110×70 + 10 presse-étoupes',
		role: 'Protection électronique au bord du bassin (entrepôt Pologne)',
		url: 'https://fr.aliexpress.com/item/1005013725390382.html',
		unitPrice: 19.96,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'verified'
	},
	{
		id: 'nb-antenna',
		name: 'Antenne SMA 868 MHz 3,5 dBi',
		role: 'Antenne externe 868 MHz (émetteur + récepteur)',
		url: 'https://fr.aliexpress.com/item/1005006503951952.html',
		unitPrice: 2.99,
		shipping: 3.49,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2 },
		status: 'verified'
	},
	{
		id: 'nb-pigtail',
		name: 'Pigtail u.FL (IPEX) vers SMA femelle',
		role: 'Sortie antenne étanche à travers le coffret IP65',
		url: 'https://fr.aliexpress.com/item/1005009812335103.html',
		unitPrice: 2.46,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2 },
		status: 'unverified'
	},
	{
		id: 'nb-box-rx',
		name: 'Petit coffret récepteur maison',
		role: 'Boîtier propre pour le récepteur ESPHome en intérieur',
		url: 'https://fr.aliexpress.com/item/1005012340982424.html',
		unitPrice: 1.58,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-holder-jst',
		name: 'Support 18650 (1S ou 2S parallèle) + câble JST-SH 1,25 mm',
		role: 'Raccordement propre des accus sur la prise batterie Heltec V3',
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'accessory',
		notes: 'Un câble JST-SH 1,25 mm est souvent fourni avec la Heltec V3 : toujours vérifier la polarité (+ / −) au multimètre avant branchement.'
	},
	{
		id: 'nb-psu-rx',
		name: 'Chargeur USB-C 5 V dédié (récepteur maison) + sachet dessiccant',
		role: 'Alim indépendante du Pi 4 homeassistant + protection condensation coffret IP65',
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'accessory',
		notes: 'Ajouter un tube/mât ~5 m si le test terrain LoRa montre une marge trop faible à 2 m.'
	}
];

export function computeBassinScenarioTotal(scenario: BassinScenarioId): number {
	return BASSIN_BOM.reduce((acc, item) => {
		const qty = item.qtyByScenario[scenario] ?? 0;
		if (qty === 0 || item.unitPrice === null) return acc;
		return acc + item.unitPrice * qty + (item.shipping ?? 0);
	}, 0);
}

export const BASSIN_OPEN_QUESTIONS = [
	{
		id: 'nb-q1',
		title: 'Géométrie du bassin',
		detail: 'Profondeur utile, forme (rectangulaire, conique…) et matériau (béton, bâche, pierre) pour convertir la distance en cm en volume/pourcentage.'
	},
	{
		id: 'nb-q2',
		title: 'Gel hivernal',
		detail: 'Le bassin gèle-t-il en surface (épaisseur, durée) ? Les ultrasons mesurent la glace sans casser, contrairement à une sonde immergée.'
	},
	{
		id: 'nb-q3',
		title: 'Support de fixation',
		detail: 'Potence, margelle ou piquet disponible au-dessus de l’eau avec ≥ 3 cm de marge au-dessus du trop-plein (zone aveugle A02YYUW).'
	},
	{
		id: 'nb-q4',
		title: 'Ombrage réel au bassin',
		detail: 'Vérifier l’ensoleillement direct en hiver (sous couvert forestier, le solaire perd l’essentiel de son intérêt → scénario C).'
	},
	{
		id: 'nb-q5',
		title: 'Fréquence & précision',
		detail: 'Cadence souhaitée (5 / 15 / 30 min) et tolérance en cm (A02YYUW ≈ ±1 cm).'
	},
	{
		id: 'nb-q6',
		title: 'Emplacement du récepteur maison',
		detail: 'Pièce ou combles orientés ENE (cap 73°) avec prise 5 V et réception Wi-Fi `<WIFI_SSID>` vers `homeassistant`.'
	},
	{
		id: 'nb-q7',
		title: 'Seuils d’alerte Home Assistant',
		detail: 'Définir niveau critique bas (sécurité pompe/arrosage), niveau haut et alerte batterie basse.'
	}
];

export const BASSIN_TUTORIAL: TutorialStep[] = [
	{
		id: 'nb-step-1',
		number: 1,
		title: 'Relevé sur site sur site (questions ouvertes)',
		duration: '30 min sur place',
		summary: 'Répondre aux 7 questions terrain avant de commander les accessoires définitifs.',
		details: [
			'Mesurer la profondeur du bassin et repérer où fixer l’A02YYUW à la verticale de l’eau.',
			'Repérer un point haut côté maison (fenêtre/combles côté ENE) captant le Wi-Fi `<WIFI_SSID>` et disposant d’une prise 230 V.',
			'Valider si le site du bassin voit le soleil en hiver ou non (tranche entre scénario C sans solaire et scénario A2 solaire).'
		]
	},
	{
		id: 'nb-step-2',
		number: 2,
		title: 'Test radio LoRa 868 MHz sur le terrain',
		duration: '1 h',
		summary: 'Valider la marge réelle RSSI/SNR avant de sceller un mât ou un coffret.',
		details: [
			'Flasher les 2 cartes Heltec Stick Lite V3 avec un sketch de ping LoRa 868 MHz (14 dBm, BW 125 kHz, SF9 puis SF10).',
			'Placer le récepteur à la maison (antenne 3,5 dBi verticale) et emmener l’émetteur au bassin.',
			'Relever RSSI (viser > −115 dBm en SF9, > −122 dBm en SF10) et SNR à 2 m du sol puis sur perche à 5 m si besoin.'
		],
		warning: 'Ne jamais alimenter un module LoRa sans son antenne 868 MHz vissée (risque de griller l’étage RF).'
	},
	{
		id: 'nb-step-3',
		number: 3,
		title: 'Câblage & firmware du nœud bassin (deep sleep optimisé)',
		duration: '1–2 h',
		summary: 'Monter l’émetteur dans le coffret IP65 avec firmware léger (PlatformIO/Arduino + RadioLib) pour un réveil < 1 s.',
		details: [
			'Câbler l’A02YYUW (3,3–5 V) directement sur la broche commutée `Vext` (3,3 V, GPIO36 actif bas) de la Heltec Stick Lite V3 : pas besoin de MOSFET externe ni de boost 5 V.',
			'Firmware émetteur : privilégier Arduino/PlatformIO + `RadioLib` (SX1262) sans Wi-Fi (réveil → lecture médiane 3 mesures A02YYUW → paquet LoRa 12 octets + CRC8 → sleep en < 1 s).',
			'Avant le deep sleep : couper `Vext`, passer le SX1262 en veille et mettre les GPIO UART en `INPUT` (haute impédance) pour éviter toute fuite par les diodes de protection du capteur.',
			'Lire la tension batterie via le pont diviseur interne de la Heltec V3 (activé uniquement pendant la mesure), passer les câbles par les presse-étoupes orientés vers le bas et glisser un sachet dessiccant dans le coffret IP65.',
			'Scénario C : connecter les 2×18650 en parallèle (cellules équilibrées à tension identique avant assemblage) sur le port JST-SH 1,25 mm en vérifiant la polarité au multimètre.'
		],
		warning:
			'Avec le scénario A2 (solaire), ne jamais charger une cellule Li-ion sous 0 °C : ajouter un thermostat/NTC de coupure ou préférer le scénario C sans solaire.'
	},
	{
		id: 'nb-step-4',
		number: 4,
		title: 'Validation de la consommation en veille profonde',
		duration: '30 min',
		summary: 'S’assurer qu’aucun composant ne maintient un courant de fuite de plusieurs mA.',
		details: [
			'Insérer le multimètre en série sur la batterie (calibre mA puis µA) une fois la carte en deep sleep.',
			'Cible : **15–50 µA** en veille profonde. Si la mesure reste à 1–5 mA, vérifier que `Vext` est bien coupé, que le SX1262 est en sleep et que les broches UART vers l’A02YYUW ne réalimentent pas le capteur par les diodes de clamp.'
		]
	},
	{
		id: 'nb-step-5',
		number: 5,
		title: 'Flasher le récepteur maison ESPHome (`sx126x`)',
		duration: '30 min',
		summary: 'Déployer la passerelle LoRa → Wi-Fi vers Home Assistant.',
		details: [
			'Utiliser le composant ESPHome natif `sx126x` (`on_packet`) sur la 2e Heltec Stick Lite V3.',
			'Connecter en Wi-Fi sur `<WIFI_SSID>` (même LAN `192.168.1.0/24` que `homeassistant` sur `192.168.1.113`).',
			'Alimenter le récepteur avec un **chargeur USB 5 V dédié** (ne pas tirer sur les ports USB du Raspberry Pi 4 `homeassistant`).',
			'Inclure dans la trame binaire : distance médiane (mm), tension batterie (mV), compteur de trame, CRC8 + exposer RSSI et SNR en capteurs diagnostic.'
		]
	},
	{
		id: 'nb-step-6',
		number: 6,
		title: 'Intégration Home Assistant (`homeassistant.local`)',
		duration: '20 min',
		summary: 'Adopter le récepteur et créer les capteurs calculés & alertes.',
		details: [
			'Adopter le nœud ESPHome dans Home Assistant (`https://homeassistant.local`).',
			'Créer un sensor template : `hauteur_eau = hauteur_capteur_fond - distance_mesuree` (et pourcentage / litres selon géométrie).',
			'Créer les alertes : niveau bas, batterie < 3,4 V, et absence de trame > 1 h (détection panne ou perte radio).'
		]
	}
];

export interface ToolItem {
	id: string;
	name: string;
	category: 'iron60' | 'pinecil' | 'essential' | 'option';
	aliName: string;
	aliUrl: string;
	aliPrice: number;
	amzName: string;
	amzUrl: string;
	amzPrice: number;
	amzShipping?: number;
	notes?: string;
}

export const TOOLING_ITEMS: ToolItem[] = [
	{
		id: 'tool-iron60',
		name: 'Fer à souder 60 W 7-in-1 (110 V US)',
		category: 'iron60',
		aliName: 'Kit 7 in 1 blue US (fer, 5 pannes, support+éponge, tresse, pince)',
		aliUrl: 'https://www.aliexpress.com/item/1005013002614318.html',
		aliPrice: 12.18,
		amzName: 'Fer FEITA 60 W',
		amzUrl: 'https://www.amazon.ca/dp/B07BJ1YXRL',
		amzPrice: 14.49,
		notes: 'Bien choisir la variante 7 in 1 blue US (110 V). Inclut déjà le support métallique + éponge et la tresse à dessouder.'
	},
	{
		id: 'tool-pinecil',
		name: 'Pinecil V2 + chargeur USB-C PD 65 W',
		category: 'pinecil',
		aliName: 'Pinecil V2 + chargeur 65 W US',
		aliUrl: 'https://www.aliexpress.com/item/1005013526506905.html',
		aliPrice: 92.79,
		amzName: 'Pinecil (B096X6SG13) + UGREEN 65 W (B0GDCPBYHF)',
		amzUrl: 'https://www.amazon.ca/dp/B096X6SG13',
		amzPrice: 95.63,
		amzShipping: 5.18,
		notes: 'Amazon : Pinecil 65,64 $ + 5,18 $ port + chargeur UGREEN 65 W 29,99 $ (B0GDCPBYHF).'
	},
	{
		id: 'tool-solder',
		name: 'Étain 63/37 0,8 mm (50 g, 2 % flux)',
		category: 'essential',
		aliName: 'Étain 63/37 0,8 mm 50 g (CF-10)',
		aliUrl: 'https://www.aliexpress.com/item/4000175878135.html',
		aliPrice: 6.35,
		amzName: 'Étain TOWOT',
		amzUrl: 'https://www.amazon.ca/dp/B09KM1W7MW',
		amzPrice: 12.99
	},
	{
		id: 'tool-cutter',
		name: 'Pince coupante de précision',
		category: 'essential',
		aliName: 'Pince coupante PLATO 170 (1 PCS)',
		aliUrl: 'https://www.aliexpress.com/item/1005004257411917.html',
		aliPrice: 4.91,
		amzName: 'Pince coupante BOENFU',
		amzUrl: 'https://www.amazon.ca/dp/B07FPBMQRZ',
		amzPrice: 10.99
	},
	{
		id: 'tool-multimeter',
		name: 'Multimètre numérique (V, Ω, continuité, µA/mA/10 A)',
		category: 'essential',
		aliName: 'ANENG XL830L (ANENG Official Store, 4,9★)',
		aliUrl: 'https://www.aliexpress.com/item/1005006904499965.html',
		aliPrice: 11.48,
		amzName: 'KAIWEETS KM100',
		amzUrl: 'https://www.amazon.ca/dp/B08CX9W7G3',
		amzPrice: 20.99,
		notes: 'Indispensable pour tester continuité, tensions 3,3 V/5 V et courant deep sleep (µA/mA sur XL830L).'
	},
	{
		id: 'tool-dupont',
		name: 'Câbles Dupont 120 pcs 20 cm (M-M + M-F + F-F)',
		category: 'essential',
		aliName: 'Combo 20cm 3kinds 120pin (M-M + M-F + F-F)',
		aliUrl: 'https://www.aliexpress.com/item/1005011922899824.html',
		aliPrice: 9.08,
		amzName: 'Dupont ELEGOO 20 cm (M-M / M-F / F-F)',
		amzUrl: 'https://www.amazon.ca/dp/B0H6F428L1',
		amzPrice: 6.99,
		notes: '40× M-M + 40× M-F + 40× F-F pour prototyper sur breadboard.'
	},
	{
		id: 'tool-breadboard',
		name: 'Breadboard 830 points',
		category: 'essential',
		aliName: 'Breadboard 830 points (1pc 830point)',
		aliUrl: 'https://www.aliexpress.com/item/1005007345339483.html',
		aliPrice: 6.53,
		amzName: 'Breadboard ELEGOO ×3',
		amzUrl: 'https://www.amazon.ca/dp/B01EV6LJ7G',
		amzPrice: 12.99
	},
	{
		id: 'tool-shrink',
		name: 'Gaine thermorétractable 127 pcs',
		category: 'option',
		aliName: 'Gaine thermorétractable 127 pcs (tailles mixtes)',
		aliUrl: 'https://www.aliexpress.com/item/1005008146302901.html',
		aliPrice: 4.43,
		amzName: 'Gaine thermorétractable (option)',
		amzUrl: 'https://www.amazon.ca/s?k=gaine+thermoretractable',
		amzPrice: 8.15
	},
	{
		id: 'tool-wick',
		name: 'Tresse à dessouder supplémentaire',
		category: 'option',
		aliName: 'Tresse 2.0mm 1.5m (déjà incluse dans le kit 7-in-1)',
		aliUrl: 'https://www.aliexpress.com/item/1005005398523384.html',
		aliPrice: 6.19,
		amzName: 'Tresse à dessouder (option)',
		amzUrl: 'https://www.amazon.ca/s?k=tresse+a+dessouder',
		amzPrice: 5.99,
		notes: 'Inutile avec le kit 60 W 7-in-1 (déjà fournie) ; utile avec le Pinecil.'
	},
	{
		id: 'tool-glasses',
		name: 'Lunettes de protection 3M',
		category: 'option',
		aliName: 'Lunettes 3M',
		aliUrl: 'https://www.aliexpress.com/item/32859402908.html',
		aliPrice: 8.42,
		amzName: 'Lunettes 3M (option)',
		amzUrl: 'https://www.amazon.ca/s?k=lunettes+protection+3M',
		amzPrice: 15.99
	},
	{
		id: 'tool-stand',
		name: 'Support de fer + nettoyeur laiton',
		category: 'option',
		aliName: 'Support Black + laiton (support simple déjà dans kit 7-in-1)',
		aliUrl: 'https://www.aliexpress.com/item/1005006089045811.html',
		aliPrice: 8.45,
		amzName: 'Nettoyeur de panne en laiton (option)',
		amzUrl: 'https://www.amazon.ca/s?k=nettoyeur+panne+laiton',
		amzPrice: 12.95,
		notes: 'Un support métallique + éponge est déjà inclus dans le kit 60 W 7-in-1.'
	}
];
