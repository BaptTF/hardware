import { budget as somfyBudget } from '../somfy/installation';

export type ProjectStatus = 'idea' | 'design' | 'prototype' | 'deployed' | 'archived';

export interface ProjectSummary {
	slug: 'multicapteur-esp32' | 'niveau-bassin' | 'volets-somfy';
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
		budgetSummary: '59,20 $ CA (carte + 5 capteurs, hors accessoires)',
		description:
			'Capteur d’ambiance complet sur secteur 5 V USB : présence mmWave (LD2410C), température/humidité/pression (BME280), CO2 (SCD41), luminosité (BH1750), niveau sonore (INMP441), particules fines en option (PMS5003) et proxy BLE actif.',
		highlights: [
			'Validé & compilé ESPHome 2026.11.2 (RAM 56,5 %, Flash 67,8 %)',
			'5 capteurs + proxy Bluetooth sur une seule carte 38 broches, PMS5003 en option',
			'Alimentation USB 5 V certifiée (jamais de 120 V exposé)'
		],
		href: '/projets/multicapteur-esp32'
	},
	{
		slug: 'niveau-bassin',
		title: 'Niveau d’eau du bassin — LoRa solaire',
		shortTitle: 'Niveau Bassin',
		status: 'design',
		platform: 'ESP32-S3 + LoRa 868 MHz (SX1262)',
		integration: 'Home Assistant (homeassistant, Pi 4)',
		location: 'Alpes du Sud · 209 m, +26,7 m',
		budgetSummary: '115,90 € de matériel chiffré + kit solaire 147 $ US, hors frais et accessoires',
		description:
			'Station solaire de 5 W avec batterie de 48 Wh. La sonde à ultrasons mesure le niveau du bassin et transmet les relevés par LoRa jusqu’à la maison, à 209 m.',
		highlights: [
			'Profil IGN RGE ALTI + orthophoto + ensoleillement PVGIS',
			'Deux Heltec et un essai radio avant fabrication',
			'Recharge solaire avec coupure au gel · pack 1S2P en alternative'
		],
		href: '/projets/niveau-bassin'
	},
	{
		slug: 'volets-somfy',
		title: 'Volets Somfy RTS',
		shortTitle: 'Volets Somfy RTS',
		status: 'deployed',
		platform: 'WT32-ETH01 + CC1101 · ESPSomfy-RTS',
		integration: 'Home Assistant + Alexa via Matter Hub',
		location: 'Appartement · salon et chambre',
		budgetSummary: `${somfyBudget} pour les quatre références commandées, hors port et accessoires`,
		description: 'Une passerelle Wi-Fi commande les trois volets de l’appartement en radio RTS. Les télécommandes d’origine restent utilisables.',
		highlights: ['Trois volets appairés', 'Radio 433,42 MHz', 'Câblage sur fils Dupont'],
		href: '/projets/volets-somfy'
	}
];

export interface BomItem {
	id: string;
	name: string;
	role: string;
	url?: string;
	price: number | null;
	category: 'base' | 'pms' | 'accessory' | 'workshop' | 'kit';
	shared?: boolean;
	warning?: string;
}

export const MULTICAPTEUR_BOM: BomItem[] = [
	{
		id: 'mc-esp32',
		name: 'ESP32-32D DevKitC',
		role: '32D Type-C · 38 broches · Wi-Fi et Bluetooth',
		url: 'https://www.aliexpress.com/item/1005007820190456.html',
		price: 7.05,
		category: 'base'
	},
	{
		id: 'mc-scd41',
		name: 'Sensirion SCD41',
		role: 'SCD41 module · CO₂, température et humidité',
		url: 'https://www.aliexpress.com/item/1005004251901089.html',
		price: 27.38,
		category: 'base',
		warning: 'Bien sélectionner la variante « SCD41 module » (pas SCD40 ni puce nue).'
	},
	{
		id: 'mc-ld2410c',
		name: 'HLK-LD2410C (radar mmWave 24 GHz)',
		role: 'Présence statique & mouvement (UART 256000 bauds, broches 2,54 mm)',
		url: 'https://www.aliexpress.com/item/1005007198006311.html',
		price: 7.59,
		category: 'base',
		warning:
			'Prendre la variante HLK-LD2410C (broches 2,54 mm compatibles Dupont), pas le LD2410B (1,27 mm nécessitant un câble spécial).'
	},
	{
		id: 'mc-bme280',
		name: 'Module GY-BME280-3.3V (I2C)',
		role: 'Température, humidité et pression (compense le SCD41)',
		url: 'https://www.aliexpress.com/item/1005007046158154.html',
		price: 10.68,
		category: 'base',
		warning:
			'La fiche mélange BME et BMP. Identifiant attendu : 0x60 pour le BME280, 0x58 pour le BMP280 sans humidité. Ce n’est pas l’adresse I²C.'
	},
	{
		id: 'mc-bh1750',
		name: 'BH1750 (module GY-302)',
		role: 'Luminosité en lux (I2C 0x23)',
		url: 'https://www.aliexpress.com/item/1005010446317363.html',
		price: 2.80,
		category: 'base'
	},
	{
		id: 'mc-inmp441',
		name: 'Microphone MEMS I2S INMP441',
		role: 'Niveau sonore RMS / crête (dB SPL approx.)',
		url: 'https://www.aliexpress.com/item/1005009706170677.html',
		price: 3.70,
		category: 'base'
	},
	{
		id: 'mc-pms5003',
		name: 'Plantower PMS5003 (option particules fines)',
		role: 'PM1.0 / PM2.5 / PM10 (UART 9600, 5 V, logique 3,3 V)',
		url: 'https://www.aliexpress.com/item/32944660534.html',
		price: 20.58,
		category: 'pms',
		warning:
			'Connecteur 1,25 mm 8 broches : vérifier câble inclus et repérer les broches 1/2/4/5 par position (les couleurs de fils varient). Intervalle ≥ 120 s + TX pour couper le ventilateur (laser ~8000 h).'
	},
	{
		id: 'mc-breadboard',
		name: 'Breadboard 830 points',
		role: '1pc 830point · Plaque d’essai sans soudure',
		price: 6.59,
		url: 'https://www.aliexpress.com/item/1005007345339483.html',
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-dupont',
		name: 'Dupont · 120 fils de 20 cm',
		role: '20cm 3kinds 120pin · M–M, M–F et F–F',
		price: 9.18,
		url: 'https://www.aliexpress.com/item/1005011922899824.html',
		shared: true,
		category: 'accessory',
		warning: 'Pour le bus I²C, prévois des liaisons plus courtes (15 cm maximum).'
	},
	{
		id: 'mc-shrink',
		name: 'Gaine thermorétractable · 127 pièces',
		role: 'Assortiment pour isoler les raccords',
		url: 'https://www.aliexpress.com/item/1005008146302901.html',
		price: 4.44,
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-pliers',
		name: 'Pince coupante PLATO 170',
		role: '1 PCS · Pour couper les pattes et les fils',
		url: 'https://www.aliexpress.com/item/1005004257411917.html',
		price: 4.99,
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-kit',
		name: 'Kit de 120 condensateurs',
		role: 'Lot facultatif si tu n’as pas déjà le condensateur du montage',
		url: 'https://www.aliexpress.com/item/32698239033.html',
		price: 5.79,
		shared: true,
		category: 'kit'
	},
	{
		id: 'mc-psu',
		name: 'Chargeur USB 5 V / 2 A',
		role: 'Déjà disponible · Utiliser un bloc certifié CSA/UL',
		price: null,
		category: 'accessory',
		warning: 'Jamais de 120 V exposé. Ne pas utiliser de HLK-PM01 (600 mA max, trop juste).'
	},
	{
		id: 'mc-usb',
		name: 'Câble USB-A → USB-C',
		role: 'Dollarama · Transfert de données indispensable au premier flash',
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-capacitor',
		name: 'Condensateur électrolytique 100–470 µF',
		role: 'Tension nominale ≥ 6,3 V · À prendre dans le lot ou à l’unité',
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-case',
		name: 'Boîtier ventilé',
		role: 'À prévoir après les essais sur plaque · Filament à apporter pour une impression au Square',
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-workshop',
		name: 'Fer, étain et multimètre',
		role: 'Le Square (BAnQ) · Réserver le poste, pas d’achat de soudure 63/37',
		url: 'https://square.banq.qc.ca/faq',
		price: null,
		shared: true,
		category: 'workshop'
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

export interface AssemblyStep extends TutorialStep {
	phase: string;
	label: string;
	module?: string;
	optional?: boolean;
	commandAfter?: number;
	filename?: string;
}

export const MULTICAPTEUR_TUTORIAL: AssemblyStep[] = [
	{
		id: 'mc-tuto-01',
		number: 1,
		phase: 'Préparation',
		label: 'Vérifier le matériel',
		title: 'Vérifier le matériel',
		duration: '10 min',
		summary: 'Avant de commencer, repère la carte ESP32 et les cinq capteurs de ton montage.',
		needs: ['La plaque d’essai 830 points, les fils Dupont et les barrettes de broches', 'Le câble USB-A → USB-C de données et le chargeur 5 V / 2 A', 'Un condensateur de 100 à 470 µF, prévu pour au moins 6,3 V'],
		details: [
			'Laisse le câble USB **débranché**. Étale les modules côté composants, puis retourne-les pour lire les références. Les couleurs et l’ordre des broches peuvent différer des illustrations.',
			'Vérifier les variantes : BME280 marqué **3.3V**, radar **LD2410C** (broches 2,54 mm), SCD41 sur petit module (pas une puce nue).',
			'Sur l’ESP32, repérer les inscriptions **3V3**, **GND**, **5V** (parfois **VIN**) et les GPIO utilisés : 14, 16, 17, 21, 22, 25, 27, 32, 33 (notés `G21`, `IO21` ou `D21` selon la carte).',
			'Toujours câbler d’après l’inscription imprimée sur la carte, jamais d’après la position sur un schéma : l’ordre des broches change selon les modèles.',
			'Photographier le dessus et le dessous de chaque module : les inscriptions sont plus dures à lire une fois les barrettes soudées.'
		],
		check: ['Tu as identifié les six cartes et trouvé une barrette mâle pour chaque module qui n’en a pas déjà une.'],
		troubleshooting: [
			{ problem: 'Le sachet indique BMP280 ou BME280 ?', fix: 'Ne te fie pas à la couleur du circuit. Le BMP280 ne mesure pas l’humidité. Le test de l’étape 8 permet de vérifier la référence.' },
			{ problem: 'Les deux rangées de broches ne rentrent pas sur la plaque', fix: 'C’est normal avec cette carte 38 broches. Pose-la à côté et utilise des fils femelle–mâle.' }
		]
	},
	{
		id: 'mc-tuto-02',
		number: 2,
		phase: 'Préparation',
		label: 'Souder les barrettes',
		title: 'Souder les barrettes de broches',
		duration: '45–60 min sur place',
		summary: 'Une barrette droite te permet de brancher les capteurs sur la plaque d’essai, sans souder les fils.',
		needs: [
			'Les modules + leurs barrettes, la breadboard (sert de gabarit), les photos de l’étape 1',
			'Au Square (BAnQ) : réserve un poste de soudure. Le fer, l’étain et le multimètre sont sur place.'
		],
		details: [
			'À souder : BME280, SCD41, BH1750, INMP441. L’ESP32 et le LD2410C seulement si leurs broches ne sont pas déjà soudées.',
			'Astuce gabarit : enfoncer la barrette (côté long) dans la breadboard, poser le module dessus, puis souder. Les broches restent droites et alignées.',
			'Mets des lunettes de protection et utilise l’extraction des fumées. Pose la panne du fer contre la première broche **et** la pastille en cuivre. Apporte un peu d’étain à la jonction, pas directement sur le fer.',
			'Retire le fil d’étain, puis le fer. Laisse refroidir sans bouger. Vérifie que la barrette est perpendiculaire avant de souder l’autre extrémité, puis les broches restantes.',
			'Une bonne soudure forme un petit cône qui rejoint la pastille. Vérifie à la loupe qu’aucune boule d’étain ne relie deux broches voisines.',
			'INMP441 : ne pas boucher le petit trou du micro avec l’étain.'
		],
		check: ['Hors tension, multimètre en continuité : une pointe sur VCC, VIN ou VDD et l’autre sur GND. **Aucun bip continu** sur chaque module.'],
		troubleshooting: [
			{
				problem: 'Bip entre VCC et GND',
				fix: 'Pont d’étain entre deux broches : réchauffer et retirer l’excédent avec de la tresse à dessouder.'
			}
		],
		warning: 'Travaille hors tension. Ne branche rien si le multimètre sonne en continu entre l’alimentation et la masse.'
	},
	{
		id: 'mc-tuto-03',
		number: 3,
		phase: 'Préparation',
		label: 'Préparer ESPHome',
		title: 'Installer ESPHome et préparer les fichiers',
		duration: '15 min',
		summary: 'Créer les secrets et un petit fichier par pièce qui reprend la config commune.',
		needs: ['Ordinateur avec le repo `hardware` cloné', 'Nom et mot de passe du Wi-Fi'],
		details: [
			'Dans un terminal à la racine du dépôt, installe ESPHome avec `uv tool install esphome` ou ouvre un environnement `nix-shell -p esphome openssl` sous NixOS. Vérifie avec `esphome version` que la version est au moins 2026.11.',
			'Linux : ajouter ton utilisateur au groupe `dialout` puis te reconnecter, sinon le port USB est refusé.',
			'Lance le bloc ci-dessous. Il crée les fichiers manquants sans écraser ceux qui existent. Garde ce terminal dans le dossier `firmware` pour les étapes suivantes.',
			'Ouvre `secrets.yaml` dans ton éditeur. Pour une première installation, remplace les trois exemples par le nom du Wi-Fi (`wifi_ssid`), son mot de passe (`wifi_password`) et la clé générée (`api_key`). Si tu as déjà une clé configurée, conserve-la.',
			'Le Wi-Fi doit être en **2,4 GHz** : l’ESP32 ne voit pas les réseaux 5 GHz.',
			'`salon.yaml` fixe le nom de la pièce et inclut `multicapteur.yaml`. Pour voir le scan I²C pendant les essais, le bloc `logger` active `DEBUG` dans le fichier de la pièce. Si le fichier existait déjà, vérifie que ce bloc est présent.',
			'Une fois `secrets.yaml` rempli, lancer `esphome config salon.yaml`.'
		],
		commandAfter: 3,
		command: `cd projects/multicapteur-esp32/firmware && {
cp -n secrets.yaml.example secrets.yaml
openssl rand -base64 32        # clé à coller dans api_key

test -e salon.yaml || cat > salon.yaml <<'YAML'
substitutions:
  room: salon
  friendly_room: "Salon"

logger:
  level: DEBUG

packages:
  multicapteur: !include multicapteur.yaml
YAML
}`,
		check: ['`esphome config salon.yaml` affiche `name: multicapteur-salon` et se termine par `Configuration is valid!`.'],
		warning: 'Ne publie pas secrets.yaml ni la clé affichée. Ne flashe jamais le fichier partagé multicapteur.yaml directement.'
	},
	{
		id: 'mc-tuto-04',
		number: 4,
		phase: 'Carte seule',
		label: 'Premier flash USB',
		title: 'Flasher l’ESP32 seul en USB',
		duration: '15–20 min',
		summary: 'Valider la carte, le câble, le Wi-Fi et le firmware avant de câbler quoi que ce soit.',
		details: [
			'Brancher l’ESP32 **seul** à l’ordinateur avec le câble USB-C (câble data).',
			'Lancer `esphome run salon.yaml` et choisir le port série (`/dev/ttyUSB0` en général).',
			'La première compilation télécharge la chaîne esp-idf : compter plusieurs minutes.',
			'Après le flash, les logs défilent. `Ctrl+C` quitte les logs, l’ESP32 continue de tourner.'
		],
		commandAfter: 2,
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
		label: 'Home Assistant',
		title: 'Ajouter l’appareil dans Home Assistant',
		duration: '5 min',
		summary: 'L’adopter maintenant permet de voir chaque capteur apparaître au fur et à mesure du câblage.',
		details: [
			'Ouvre Home Assistant sur le même réseau. Dans **Paramètres → Appareils et services**, repère la carte ESPHome `multicapteur-salon` et clique sur **Configurer**.',
			'Si rien n’apparaît, choisis **Ajouter une intégration → ESPHome**. Indique l’adresse IP notée à l’étape 4 et le port `6053`.',
			'Quand Home Assistant demande la clé de chiffrement, copie uniquement la valeur de `api_key` sans guillemets depuis `secrets.yaml`. Choisis la pièce Salon et ouvre la fiche de l’appareil.',
			'Attends le premier relevé des diagnostics (environ 60 s). Garde cette fiche ouverte pendant le montage.'
		],
		check: [
			'L’appareil **Multicapteur Salon** est en ligne avec Signal WiFi, Uptime et Heap libre.',
			'Les autres capteurs sont « Inconnu » ou « Indisponible » : normal, ils ne sont pas encore câblés.'
		]
	},
	{
		id: 'mc-tuto-06',
		number: 6,
		phase: 'Câblage des capteurs',
		label: 'Alimentation',
		title: 'Préparer la breadboard : rails 3,3 V, 5 V et GND',
		duration: '10 min',
		summary: 'Distribuer les alimentations une fois pour toutes avant d’ajouter les capteurs.',
		details: [
			'L’ESP32 38 broches est trop large pour la breadboard : le poser à côté et relier ses broches à la breadboard avec des câbles Dupont **femelle → mâle**.',
			'Les longs rails latéraux distribuent le courant. Au centre, les trous sont reliés par groupes de cinq de chaque côté de la fente. Si les rails sont coupés au milieu, reste sur la même moitié ou relie les deux segments de chaque rail séparément.',
			'Utilise toujours la même couleur : rouge pour 3V3, orange pour 5V, noir pour GND (la masse commune).',
			'Rail **+ du haut = 3V3** (broche 3V3 de l’ESP32). Rail **+ du bas = 5V** (broche 5V/VIN). Les deux rails **−** sur GND, reliés entre eux.',
			'Marquer le rail 5 V (ruban adhésif « 5V ») pour ne jamais y brancher un capteur 3,3 V.',
			'Place le condensateur 100–470 µF entre 3V3 et GND : patte courte / bande « − » côté GND. Vérifie visuellement chaque trajet avant de rebrancher l’USB.',
			'Effectue les contrôles ci-dessous, puis débranche à nouveau l’USB. Réserve deux groupes de cinq trous distincts pour les signaux SDA et SCL.'
		],
		check: [
			'Vérifie au multimètre les rails 3,3 V et 5 V par rapport à GND. Sur certains DevKit, VIN n’est pas une sortie 5 V exploitable depuis l’USB. Si la tension chute ou si la sortie n’est pas documentée pour cette charge, ne branche pas le radar ni le PMS sur ce rail.',
			'L’ESP32 démarre toujours normalement (LED allumée, appareil en ligne dans Home Assistant).'
		],
		warning: 'Un condensateur électrolytique monté à l’envers chauffe et peut éclater : bande « − » vers GND.'
	},
	{
		id: 'mc-tuto-07',
		number: 7,
		phase: 'Câblage des capteurs',
		label: 'BH1750 · Luminosité',
		module: 'bh1750',
		title: 'Brancher le BH1750 et mesurer la lumière',
		duration: '10 min',
		summary: 'Ce premier module permet de tester le bus I²C : deux fils partagés pour les données (SDA) et l’horloge (SCL).',
		details: [
			'Enfiche le module en plaçant chaque broche dans un groupe de trous différent. Laisse la face sensible à la lumière visible et la broche **ADDR libre**.',
			'Relie les deux groupes réservés à GPIO21 et GPIO22. Pars de ces groupes vers SDA et SCL du capteur. Les deux capteurs suivants se brancheront en parallèle ici.',
			'Ajoute VCC et GND selon le schéma. Le kit Dupont contient des fils de 20 cm. Pour le bus I²C, utilise plutôt des cavaliers courts (15 cm maximum) et rapproche les modules de la plaque.'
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
		phase: 'Câblage des capteurs',
		label: 'BME280 · Climat',
		module: 'bme280',
		title: 'BME280 (température, humidité, pression)',
		duration: '10 min',
		summary: 'Réutilise les deux lignes I²C du BH1750. Le BME280 sert aussi de référence de pression au capteur de CO₂.',
		details: [
			'Laisse le BH1750 en place. Déporte le BME280 de 5 à 10 cm de l’ESP32 pour ne pas mesurer la chaleur de la carte.',
			'Relie SDA au groupe de GPIO21 et SCL à celui de GPIO22. Ajoute la masse et le 3,3 V.',
			'Version à six broches : vérifie la fiche du module. Pour sélectionner I²C à `0x76`, CSB doit être au niveau haut et SDO au niveau bas. Laisse-les libres seulement si la carte les fixe déjà à ces niveaux.'
		],
		check: [
			'Logs : `0x76` apparaît dans le scan, en plus de `0x23`.',
			'Home Assistant : Température, Humidité et Pression ont des valeurs ; souffler dessus fait monter l’humidité.'
		],
		troubleshooting: [
			{
				problem: '`0x76` dans le scan mais `Wrong chip ID or no response` pour le BME280',
				fix: 'Vérifie les fils et la référence. Un identifiant de puce `0x58` au lieu de `0x60` indique un BMP280 sans humidité. Dans ce cas, remplace le module par un BME280.'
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
		phase: 'Câblage des capteurs',
		label: 'SCD41 · CO₂',
		module: 'scd41',
		title: 'Ajouter le SCD41 pour mesurer le CO₂',
		duration: '10 min + 2 min d’attente',
		summary: 'C’est le dernier module du bus I²C. Le SCD41 effectue une mesure toutes les 30 secondes en mode basse consommation.',
		details: [
			'Place le module à l’air libre, à 5–10 cm des sources de chaleur. Ne touche pas la membrane blanche et ne la recouvre pas.',
			'Branche SDA et SCL sur les mêmes groupes que les deux autres modules. Relie GND et VIN (ou VCC) aux rails du haut. Vérifie le sens du condensateur avant la remise sous tension.'
		],
		check: [
			'Logs : `0x62` apparaît dans le scan, avec `0x23` et `0x76`.',
			'Home Assistant : CO2 apparaît après environ 1 min (une mesure toutes les 30 s), typiquement 400–1000 ppm.',
			'Reste quelques instants à proximité, sans souffler directement sur la membrane. La mesure doit réagir à l’air expiré, puis diminuer quand tu aères.'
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
		phase: 'Câblage des capteurs',
		label: 'INMP441 · Son',
		module: 'inmp441',
		title: 'INMP441 (niveau sonore)',
		duration: '10 min',
		summary: 'Le microphone utilise son propre bus audio I²S, indépendant du bus I²C. Il mesure un niveau sonore en dB, pas une valeur certifiée en dBA.',
		details: [
			'VDD → rail 3V3, GND → GND, **L/R → GND** (obligatoire).',
			'Relie WS (sélection du canal) à GPIO25, SCK (horloge) à GPIO32 et SD (données) à GPIO33. Ne confonds pas SCK avec SCL du bus I²C.',
			'Garde le trou du micro dégagé, y compris s’il se trouve dessous. Un fil maintient L/R à la masse pour capter sur le canal gauche.'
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
		phase: 'Câblage des capteurs',
		label: 'LD2410C · Présence',
		module: 'ld2410c',
		title: 'LD2410C (présence) : sur le rail 5 V',
		duration: '10 min',
		summary: 'Le radar est alimenté en 5 V. Ses données passent par deux lignes série UART en logique 3,3 V, à 256 000 bauds.',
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
		phase: 'Câblage des capteurs',
		label: 'PMS5003 · Particules',
		module: 'pms5003',
		optional: true,
		title: 'PMS5003 (particules fines, option)',
		duration: '15 min',
		summary: 'À faire seulement si le PMS5003 a été acheté.',
		details: [
			'Ouvrir `salon.yaml` et ajouter sous `packages:` la ligne ci-dessous, sans toucher au reste (seulement dans les pièces qui ont le capteur).',
			'Câbler par **position** sur le connecteur (les couleurs varient) : broche 1 → 5V, 2 → GND, 4 → GPIO14, 5 → GPIO27. Broches 3 et 6 non connectées.',
			'Vérifie le câblage, rebranche l’alimentation USB, puis valide avec `esphome config salon.yaml`. Lance `esphome run salon.yaml` et choisis la mise à jour Wi-Fi (OTA).'
		],
		commandAfter: 1,
		filename: 'salon.yaml',
		command: `# salon.yaml : ajouter cette ligne sous packages: (ne rien supprimer d’autre)
  pms5003: !include pms5003.yaml`,
		check: ['Le ventilateur tourne ~30 s toutes les 2 min ; PM1.0, PM2.5 et PM10 apparaissent dans Home Assistant.']
	},
	{
		id: 'mc-tuto-13',
		number: 13,
		phase: 'Finalisation',
		label: 'Test de 24 h',
		title: 'Test d’endurance de 24 h',
		duration: '24 h',
		summary: 'Vérifier que Bluetooth + micro + Wi-Fi tiennent dans la RAM sur la durée.',
		details: [
			'Une fois les capteurs validés, enlève le bloc `logger` ajouté dans `salon.yaml` pour retrouver le niveau `INFO` de la configuration commune. Lance `esphome config salon.yaml` puis `esphome run salon.yaml` et choisis le Wi-Fi.',
			'Laisser tourner tout le montage sur le chargeur 5 V 2 A définitif.',
			'Dans Home Assistant, ouvre la fiche de l’appareil et note les valeurs **Uptime** (durée depuis le démarrage) et **Heap libre** (mémoire disponible).',
			'Après 24 h, ouvre l’historique de ces deux entités. Cherche une chute brutale de la durée ou une baisse continue de la mémoire, plutôt que de petites variations normales.'
		],
		check: ['Uptime n’est jamais retombé à 0 et Heap libre reste stable.'],
		troubleshooting: [
			{
				problem: 'Redémarrages ou Heap libre qui baisse',
				fix: 'Vérifie d’abord l’alimentation et le condensateur. Si le problème persiste, réduis `connection_slots` de 3 à 2 puis à 1 dans le fichier partagé, recompile et refais le test après chaque changement.'
			}
		]
	},
	{
		id: 'mc-tuto-14',
		number: 14,
		phase: 'Finalisation',
		label: 'Calibration',
		title: 'Calibrer température, CO2, son et radar',
		duration: '1 h + 1 semaine d’observation',
		summary: 'Ajuster les réglages pièce par pièce dans `salon.yaml`, puis reflasher en OTA.',
		details: [
			'Température : après 1 h en position finale, compare **Température SCD41** à un thermomètre fiable placé à côté. Ajoute l’écart (mesure moins référence) à `scd_temp_offset`. Exemple : 21,5 °C au lieu de 22 °C → 4,0 − 0,5 = **3,5**.',
			'Son : compare le niveau moyen sur 30 s à un sonomètre. Si le micro surestime de 2 dB, diminue `spl_offset` de 120 à **118**. Sans référence, conserve le réglage et compare seulement les variations.',
			'Ajouter ces deux réglages sous `substitutions:` dans `salon.yaml`, à côté des lignes existantes (ex. `bme280_address`) : ils remplacent ceux de `multicapteur.yaml` pour cette pièce seulement.',
			'CO₂ : aère la pièce chaque semaine pour exposer le SCD41 à l’air extérieur. Si ce n’est pas possible, désactive la calibration automatique (`automatic_self_calibration: false` dans le bloc `scd4x` de la configuration commune) et prévois une calibration manuelle. Cette modification concerne toutes les pièces recompilées.',
			'Radar : si la présence est détectée à travers une cloison, éloigne le module du mur, réoriente-le et refais le test pièce vide. Écarte les rideaux et les ventilateurs de son champ.',
			'Valide avec `esphome config salon.yaml`, puis lance `esphome run salon.yaml` en Wi-Fi. Attends une heure et compare à nouveau les mesures.'
		],
		check: ['Les valeurs restent proches des références et le radar ne déclenche plus depuis la pièce voisine.'],
		commandAfter: 3,
		filename: 'salon.yaml',
		command: `# salon.yaml : ajouter ces lignes sous substitutions: (valeurs d’exemple, ne rien supprimer d’autre)
  scd_temp_offset: "3.5"
  spl_offset: "118.0"`
	},
	{
		id: 'mc-tuto-15',
		number: 15,
		phase: 'Finalisation',
		label: 'Mise en boîtier',
		title: 'Mise en boîtier et installation',
		duration: '30–60 min',
		summary: 'Placer chaque capteur là où il mesure juste, sans chaleur parasite.',
		details: [
			'BME280 et SCD41 au bout de fils de 5–10 cm, dans une zone aérée, loin de l’ESP32, du LD2410C et du PMS5003 (ils chauffent).',
			'LD2410C face à la pièce, derrière du plastique fin (PLA/PETG), jamais derrière du métal.',
			'BH1750 face à la lumière ambiante ; trou du micro INMP441 dégagé.',
			'Sur la plaque d’essai : chargeur USB 5 V certifié. Sur le PCB MC-A : entrée J9 seule, jamais d’USB sur le DevKit installé. Les mises à jour suivantes se font en OTA (`esphome run salon.yaml`).'
		],
		check: ['Après 1 h dans le boîtier, les valeurs restent cohérentes avec celles de la breadboard (refaire l’étape 14 si la température a dérivé).']
	},
	{
		id: 'mc-tuto-16',
		number: 16,
		phase: 'Finalisation',
		label: 'Autre pièce',
		optional: true,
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
		commandAfter: 1,
		command: `test -e chambre.yaml || cat > chambre.yaml <<'YAML'
substitutions:
  room: chambre
  friendly_room: "Chambre"

logger:
  level: DEBUG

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
		id: 'A2',
		name: 'Scénario A2 — Solaire + A02YYUW',
		badge: 'Installation visée · solaire',
		summary: 'La batterie extérieure du kit AxON se recharge au soleil et fournit 5 V à la station. Pas d’accus à changer chaque année si le bilan d’hiver se confirme.',
		pros: [
			'Recharge et alimentation simultanées, même avec un émetteur qui dort entre les mesures',
			'Charge bloquée hors de 0 à 45 °C, sortie utilisable de −15 à 60 °C selon Voltaic'
		],
		cons: [
			'Kit à chiffrer livré en France. Prévoir un emplacement dégagé au sud.',
			'Le convertisseur consomme même au repos. Vérifier la réserve pendant le gel ou sous la neige.'
		]
	},
	{
		id: 'C',
		name: 'Scénario C — Sans solaire (2×18650)',
		badge: 'Alternative sans panneau',
		summary: 'LoRa P2P 868 MHz + A02YYUW IP67 + pack 18650 (pas de panneau ni chargeur MPPT).',
		pros: [
			'Pas de recharge sur place en hiver',
			'Objectif : plus d’un an à une mesure toutes les 15 min, à vérifier sur le prototype',
			'A02YYUW alimentable directement sur la broche commutée Vext (3,3 V) de la Heltec V3'
		],
		cons: ['Remplacement ou recharge manuelle du pack, fréquence à confirmer']
	},
	{
		id: 'A1',
		name: 'Scénario A1 — Solaire + JSN-SR04T',
		summary: 'LoRa P2P 868 MHz + JSN-SR04T économique + boost 5 V + solaire + 18650.',
		pros: ['Capteur très bon marché (~3 €)'],
		cons: [
			'Zone aveugle ~20–25 cm',
			'Qualité variable selon les lots, nécessite 5 V (~30 mA)',
			'Pas de protection contre la charge à froid dans ce montage'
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
		notes: 'Vérifier la sortie commutée Vext 3,3 V sur la révision reçue. Le GPIO de commande ne sert pas d’alimentation.'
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
		id: 'nb-axon',
		name: 'Voltaic AxON 5 W · K-P105-V50 avec câble W265',
		role: 'Panneau P105, batterie V50 48 Wh sous le panneau, support BK102 et câble M8 vers fils libres.',
		url: 'https://voltaicsystems.com/5-watt-axon/',
		unitPrice: null,
		qtyByScenario: { A2: 1 },
		status: 'unverified',
		notes: '147 $ US au catalogue, hors port et taxes. Confirmer la livraison en France et le câble W265. Ne pas ajouter de chargeur ni de pack interne.'
	},
	{
		id: 'nb-solar-harness',
		name: 'Fixation et faisceau 5 V',
		role: 'Deux colliers ou étriers adaptés au poteau, attaches UV, deuxième presse-étoupe, deux jonctions isolées et connecteur détrompé débrochable.',
		unitPrice: null,
		qtyByScenario: { A2: 1 },
		status: 'accessory',
		notes: 'En option pour lire la tension : 10 kΩ en série et 100 nF vers la masse sur GPIO4. Vérifier le signal avant raccordement.'
	},
	{
		id: 'nb-solar',
		name: 'Panneau solaire 5 W 6 V',
		role: 'Recharge batterie (PVGIS min. 4,0 kWh/m²/j en déc.)',
		url: 'https://fr.aliexpress.com/item/1005012370859022.html',
		unitPrice: 9.99,
		qtyByScenario: { A1: 1, B: 1 },
		status: 'verified'
	},
	{
		id: 'nb-cn3791',
		name: 'Chargeur solaire MPPT CN3791 (6 V)',
		role: 'Régulation charge 1S Li-ion',
		url: 'https://fr.aliexpress.com/item/1005008744020414.html',
		unitPrice: 3.19,
		qtyByScenario: { A1: 1, B: 1 },
		status: 'verified',
		notes: 'Attention : pas de coupure de charge < 0 °C intégrée.'
	},
	{
		id: 'nb-18650',
		name: 'Accus LiitoKala 18650 3400 mAh (lot)',
		role: 'Stockage énergie des variantes solaires uniquement',
		url: 'https://fr.aliexpress.com/item/1005010576713983.html',
		unitPrice: 13.99,
		qtyByScenario: { A1: 1, B: 1 },
		status: 'verified',
		notes: 'Vérifier protections et compatibilité du chargeur. Non retenu pour la station C : choisir un pack assemblé et protégé.'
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
		name: 'Pack protégé 1S · support et câble compatibles',
		role: 'Vérifier la prise batterie sur la révision reçue de la Heltec V3',
		unitPrice: null,
		qtyByScenario: { C: 1, A1: 1, B: 1 },
		status: 'accessory',
		notes: 'Confirmer le pas et la polarité au multimètre avant branchement. Pour deux cellules, utiliser un pack 1S2P assemblé et protégé, jamais 2S.'
	},
	{
		id: 'nb-psu-rx',
		name: 'Chargeur USB-C 5 V dédié (récepteur maison) + sachet dessiccant',
		role: 'Alim indépendante du Pi 4 homeassistant + protection condensation coffret IP65',
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'accessory',
		notes: 'Tester plusieurs positions accessibles avant de choisir la fixation. Un seul mât de 5 m ne dégage pas le relief.'
	},
	{
		id: 'nb-bracket',
		name: 'Potence, traversée SMA à joint et fixations',
		role: 'Adapter la longueur et les entraxes au bassin, protéger le câble et vérifier la tenue du support.',
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1 },
		status: 'accessory'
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
		detail: 'Le bassin gèle-t-il en surface ? Note l’épaisseur et la durée. Un écho sur la glace ne donne pas le niveau d’eau libre.'
	},
	{
		id: 'nb-q3',
		title: 'Support de fixation',
		detail: 'Potence, margelle ou piquet disponible au-dessus de l’eau avec ≥ 3 cm de marge au-dessus du trop-plein (zone aveugle A02YYUW).'
	},
	{
		id: 'nb-q4',
		title: 'Ombrage réel au bassin',
		detail: 'Relève en décembre les heures de soleil direct, la neige et les températures du pack. À défaut de soleil, déplace le panneau ou envisage le scénario C.'
	},
	{
		id: 'nb-q-solar',
		title: 'Essais de recharge et de reprise',
		detail: 'Note les Wh livrés sur 24 h et la tension à l’aube pendant une semaine. Vérifie que la station passe la nuit sans interruption, reprend après coupure et récupère sa charge au soleil. À refaire en hiver.'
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

export const BASSIN_TUTORIAL: AssemblyStep[] = [
	{
		id: 'nb-step-1',
		number: 1,
		phase: 'Étude de terrain',
		label: 'Relever les dimensions',
		title: 'Mesurer le bassin sur site',
		duration: '30 min sur place',
		summary: 'Le capteur mesure la distance jusqu’à la surface. Pour en déduire le niveau d’eau, commence par choisir un point de référence fixe.',
		needs: ['Mètre ruban, carnet, téléphone pour les photos et repère fixe sur la margelle.', 'Accès sûr depuis la berge. Ne te penche pas au-dessus de l’eau.'],
		details: [
			'Repère le trop-plein et un support rigide. Prévois une visée verticale, sans paroi, branche ou tuyau dans le faisceau. Les dimensions du dessin sont des exemples.',
			'Depuis la future face du capteur, relève la distance au fond et au niveau maximal. Si le fond est inaccessible, utilise une cote connue et la profondeur correspondante. Garde la même verticale pour les trois mesures.',
			'Pour l’A02YYUW, prévois une marge au-delà des 3 cm de zone aveugle et reste en deçà de 450 cm à vide. Vérifie plusieurs niveaux avec une règle graduée.',
			'Côté maison, cherche un point haut vers l’est-nord-est avec prise et Wi-Fi. Observe l’ombre des arbres et relève les risques de gel. Reporte tes observations dans le carnet de terrain avant de commander.'
		],
		check: ['Les distances de référence sont notées, la hauteur calculée concorde avec la règle et les deux emplacements radio sont accessibles.'],
		troubleshooting: [{ problem: 'Le calcul donne une hauteur négative.', fix: 'Reprends toutes les cotes depuis la face du capteur, dans la même unité. Vérifie que le fond de référence est plus loin que la surface.' }]
	},
	{
		id: 'nb-step-2',
		number: 2,
		phase: 'Étude de terrain',
		label: 'Tester la liaison LoRa',
		title: 'Tester la liaison sur 209 mètres',
		duration: '1 h',
		summary: 'Le relief coupe la ligne de vue. Seul un essai sur place permet de savoir si les messages arrivent malgré les arbres.',
		needs: ['Deux Heltec Wireless Stick Lite V3 en bande EU868, deux antennes 868 MHz et deux alimentations USB.', 'Archive de l’onglet Firmware : maison.yaml sur le récepteur, profil radio sur l’émetteur.'],
		details: [
			'Sur table, monte les antennes puis programme une carte en émission et l’autre en réception. Utilise les mêmes fréquence, bande passante (125 kHz), facteur d’étalement (SF9) et codage. Respecte la puissance rayonnée et le temps d’émission autorisés dans la sous-bande choisie.',
			'Vérifie que le compteur progresse à courte distance. Place ensuite le récepteur côté maison et emporte l’émetteur au bassin. Oriente les deux antennes à la verticale et commence à environ 2 m du sol.',
			'Pour chaque emplacement, compare le nombre de messages envoyés et reçus. Note les numéros manquants, le RSSI (puissance reçue) et le SNR (rapport signal/bruit). Compare des séries de même longueur.',
			'Si la réception est irrégulière, change un seul paramètre : emplacement, hauteur accessible, puis SF10 sur les deux appareils. Refais un essai après la pluie avant toute fixation définitive.'
		],
		check: ['Les résultats sont consignés pour chaque position. Aucun trou prolongé dans les relevés au rythme prévu.'],
		troubleshooting: [{ problem: 'Rien ne parvient à la maison.', fix: 'Rapproche les cartes. Si la liaison revient, teste une autre fenêtre et vérifie le profil de terrain. Sinon, compare les réglages et les connecteurs hors tension.' }],
		warning: 'Ne jamais alimenter un module LoRa sans son antenne 868 MHz vissée (risque de griller l’étage RF).'
	},
	{
		id: 'nb-step-3',
		number: 3,
		phase: 'Prototype sur table',
		label: 'Préparer l’émetteur',
		title: 'Préparer le capteur côté bassin',
		duration: '1–2 h',
		summary: 'Teste la sonde A02YYUW avec le profil banc sur USB avant de raccorder l’alimentation solaire.',
		details: [
			'Hors tension, repère Ve et GND en haut à gauche de la Heltec, USB en haut. TX de la sonde va sur GPIO18, neuvième contact de droite. Isole RX pour le mode filtré. Vérifie le dessin dans PCB avant de souder.',
			'Relie les masses, le TX du capteur à la réception UART de la carte et VCC à la sortie vérifiée. Branche l’antenne, puis alimente par USB, batterie déconnectée. Compare trois distances connues avec une cible plane.',
			'Le programme RadioLib sans Wi-Fi envoie la médiane de trois trames valides, le compteur et un CRC8. Après 2,5 s sans trois mesures, il signale une valeur absente.',
			'Avant le deep sleep : couper `Vext`, passer le SX1262 en veille et mettre les GPIO UART en `INPUT` (haute impédance) pour éviter toute fuite par les diodes de protection du capteur.',
			'Mets à jour le récepteur avec le nouveau maison.yaml et pond.h. Flashe ensuite le profil `solaire` sur l’émetteur. Garde l’USB seul pour l’essai de consommation.'
		],
		check: ['La distance varie dans le bon sens avec la cible. Le compteur avance à chaque réveil et le capteur est hors tension entre deux mesures.'],
		warning:
			'En solaire, laisse la prise batterie JP1 vide. Débranche entièrement le faisceau solaire avant toute connexion USB au PC.'
	},
	{
		id: 'nb-step-4',
		number: 4,
		phase: 'Prototype sur table',
		label: 'Dimensionner le solaire',
		title: 'Mesurer la consommation sur 24 heures',
		duration: '24 h de relevé',
		summary: 'La station solaire passe par le 5 V, pas par la prise batterie. Mesure son énergie réelle à 5 V, réveils compris.',
		details: [
			'Antenne et sonde branchées, intercale un compteur USB en Wh assez sensible aux faibles courants entre un chargeur secteur et la Heltec. Remets le compteur à zéro. N’utilise pas un ordinateur qui se met en veille.',
			'Après 24 h, reporte les Wh dans Autonomie et vérifie les réveils dans Home Assistant. Le compteur USB donne une première approximation : confirme ensuite en série sur la sortie 5 V du kit.',
			'Teste une semaine, puis à nouveau en hiver. Compare la tension chaque matin à la même heure et surveille les interruptions. Si la charge ne remonte pas, cherche une zone moins ombragée avant de changer de panneau.'
		],
		check: ['La dépense sur 24 h est notée. La simulation couvre les périodes sans recharge envisagées, à confirmer au bassin.']
	},
	{
		id: 'nb-step-5',
		number: 5,
		phase: 'Maison et installation',
		label: 'Configurer le récepteur',
		title: 'Relayer les messages vers la maison',
		duration: '30 min',
		summary: 'Déployer la passerelle LoRa → Wi-Fi vers Home Assistant.',
		details: [
			'Reprends le récepteur maison.yaml programmé à l’étape 2. Renseigne dans Firmware les distances et seuils réels, télécharge le YAML personnalisé et conserve pond.h et tes secrets locaux.',
			'Valide le fichier avec `esphome config maison.yaml` puis lance `esphome run maison.yaml` via le réseau. Le récepteur vérifie la trame, le CRC8 et le compteur puis publie la distance, la tension et les diagnostics radio.',
			'Vérifie la session, le compteur et les millimètres dans les journaux. Le profil radio sans sonde ne doit pas générer de hauteur.',
			'Place ensuite le récepteur à l’emplacement retenu. Utilise un chargeur USB 5 V dédié, pas un port du Raspberry Pi.'
		],
		check: ['La carte rejoint le Wi-Fi et les données décodées correspondent aux mesures de l’émetteur. Un message invalide ne remplace pas la dernière valeur.']
	},
	{
		id: 'nb-step-6',
		number: 6,
		phase: 'Maison et installation',
		label: 'Home Assistant',
		title: 'Vérifier le niveau dans Home Assistant',
		duration: '20 min',
		summary: 'Adopter le récepteur et créer les capteurs calculés & alertes.',
		details: [
			'Dans Home Assistant, ouvre **Paramètres → Appareils et services → ESPHome**. Ajoute le récepteur et vérifie les entités distance, tension et compteur.',
			'Les profils de terrain et le YAML étalonné donnent la hauteur en cm : distance au fond en cm − distance mesurée en mm ÷ 10. Une mesure absente ou trop ancienne doit apparaître inconnue, jamais zéro.',
			'Teste les seuils bas et haut, puis le silence radio (1 h à 15 min de cadence). Ne programme une alerte batterie qu’avec une mesure de tension validée : elle est absente du profil solaire de base.',
			'À Montréal, prépare et teste le coffret selon la rubrique PCB : traversée SMA à joint, deux presse-étoupes vers le bas, essai d’étanchéité à vide, platine et câblage. Ajoute le dessiccant et ferme le couvercle avant le transport.'
		],
		check: ['La mesure concorde avec le relevé manuel. Les alertes de niveau et de perte de liaison se déclenchent puis se réarment.']
	},
	{
		id: 'nb-step-7',
		number: 7,
		phase: 'Maison et installation',
		label: 'Poser le panneau',
		title: 'Installer la station solaire',
		duration: 'Pose et suivi sur 7 jours',
		summary: 'Le panneau et sa batterie se montent ensemble sur un support séparé, à portée du câble de 1,5 m. Le coffret du capteur reste à l’ombre.',
		details: [
			'En France, fixe la station déjà fermée, presse-étoupes vers le bas. Installe la sonde sur la potence, face parallèle à l’eau, à l’écart de la paroi. Vérifie le dégagement au niveau le plus bas.',
			'Vise le sud avec le support BK102 à 40° de l’horizontale. Évite les ombres de l’antenne, des branches et du mât. Laisse la batterie derrière le panneau et l’antenne LoRa à distance du métal.',
			'Fixe les câbles sans traction avec une boucle anti-goutte. Antenne en place, branche la fiche M8 du W265 sur la sortie 5 V de l’AxON puis allume la V50. Aucune soudure ni ouverture du coffret sur place.',
			'Vérifie la réception coffret fermé, une nuit complète et le retour du soleil. Surveille la reprise après coupure et note les résultats dans le carnet. Recommence au premier épisode de gel.'
		],
		check: ['La tension est stable sous émission, les relevés passent la nuit et le pack se recharge le jour, dans sa plage de température.'],
		warning: 'Pas de panneau nu sur la Heltec. La batterie AxON bloque la charge hors de 0 à 45 °C. Sous −15 °C, la sortie peut se couper.'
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
