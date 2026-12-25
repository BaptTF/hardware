import { bilingual } from '../i18n';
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

export const PROJECTS = bilingual<ProjectSummary[]>(t => [
	{
		slug: 'multicapteur-esp32',
		title: t('Multicapteur ESP32 par pièce', 'ESP32 multisensor for each room'),
		shortTitle: t('Multicapteur ESP32', 'ESP32 multisensor'),
		status: 'design',
		platform: 'ESP32-WROOM-32 DevKit V1 · ESPHome (esp-idf)',
		integration: t('Home Assistant + Proxy Bluetooth actif', 'Home Assistant + active Bluetooth proxy'),
		location: t('Intérieur (1 unité par pièce)', 'Indoors (one unit per room)'),
		budgetSummary: t('59,20 $ CA (carte + 5 capteurs, hors accessoires)', 'CA$59.20 (board and five sensors, excluding accessories)'),
		description:
			t(
				'Capteur d’ambiance complet sur secteur 5 V USB : présence mmWave (LD2410C), température/humidité/pression (BME280), CO2 (SCD41), luminosité (BH1750), niveau sonore (INMP441), particules fines en option (PMS5003) et proxy BLE actif.',
				'A USB-powered 5 V room monitor with mmWave presence detection (LD2410C), temperature, humidity and pressure (BME280), CO₂ (SCD41), light (BH1750), sound level (INMP441), optional fine particles (PMS5003) and an active BLE proxy.'
			),
		highlights: [
			t('Validé & compilé ESPHome 2026.11.2 (RAM 56,5 %, Flash 67,8 %)', 'Validated and built with ESPHome 2026.11.2 (56.5% RAM, 67.8% flash)'),
			t(
				'5 capteurs + proxy Bluetooth sur une seule carte 38 broches, PMS5003 en option',
				'Five sensors and a Bluetooth proxy on a single 38-pin board, plus an optional PMS5003'
			),
			t('Alimentation USB 5 V certifiée (jamais de 120 V exposé)', 'Certified 5 V USB power supply (no exposed mains wiring)')
		],
		href: '/projets/multicapteur-esp32'
	},
	{
		slug: 'niveau-bassin',
		title: t('Niveau d’eau du bassin — LoRa', 'LoRa pond level monitor'),
		shortTitle: t('Niveau Bassin', 'Pond level'),
		status: 'design',
		platform: 'ESP32-S3 + LoRa 868 MHz (SX1262)',
		integration: t('Home Assistant (récepteur ESPHome sur Pi 4)', 'Home Assistant (ESPHome receiver on a Pi 4)'),
		location: t('Alpes du Sud · 209 m, +26,7 m', 'Southern Alps · 209 m, +26.7 m'),
		budgetSummary: t(
			'131,23 € de matériel chiffré, hors piles, composants de la carte et fixations',
			'€131.23 for priced parts, excluding batteries, board components and mounting hardware'
		),
		description:
			t(
				'Station autonome sur piles AA, entretenue au printemps et à l’automne. Une sonde immergée ou à ultrasons mesure le niveau et transmet les relevés par LoRa jusqu’à la maison, à 209 m.',
				'Self-contained station on AA batteries, serviced in spring and autumn. A submerged or ultrasonic probe measures the water level and sends readings to the house over LoRa, 209 m away.'
			),
		highlights: [
			t('Scan 3D du bassin à explorer, profil radio sur LiDAR HD de l’IGN', '3D scan of the pond to explore, radio profile from IGN LiDAR HD data'),
			t('Deux Heltec et un essai radio avant fabrication', 'Two Heltec boards and a radio test before fabrication'),
			t('Quatre piles AA par saison, sans panneau ni batterie à recharger', 'Four AA cells per season, no panel and no battery to recharge')
		],
		href: '/projets/niveau-bassin'
	},
	{
		slug: 'volets-somfy',
		title: t('Volets Somfy RTS', 'Somfy RTS shutters'),
		shortTitle: t('Volets Somfy RTS', 'Somfy RTS shutters'),
		status: 'deployed',
		platform: 'WT32-ETH01 + CC1101 · ESPSomfy-RTS',
		integration: 'Home Assistant + Alexa via Matter Hub',
		location: t('Appartement · salon et chambre', 'Apartment · living room and bedroom'),
		budgetSummary: t(`${somfyBudget.fr} pour les quatre références commandées, hors port et accessoires`, `${somfyBudget.en} for the four items ordered, excluding shipping and accessories`),
		description: t(
			'Une passerelle Wi-Fi commande les trois volets de l’appartement en radio RTS. Les télécommandes d’origine restent utilisables.',
			'A Wi-Fi gateway controls all three shutters in the apartment over RTS radio. The original remotes still work.'
		),
		highlights: [t('Trois volets appairés', 'Three paired shutters'), t('Radio 433,42 MHz', '433.42 MHz radio'), t('Câblage sur fils Dupont', 'Dupont jumper wires')],
		href: '/projets/volets-somfy'
	}
]);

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

export const MULTICAPTEUR_BOM = bilingual<BomItem[]>(t => [
	{
		id: 'mc-esp32',
		name: 'ESP32-32D DevKitC',
		role: t('32D Type-C · 38 broches · Wi-Fi et Bluetooth', '32D Type-C · 38 pins · Wi-Fi and Bluetooth'),
		url: 'https://www.aliexpress.com/item/1005007820190456.html',
		price: 7.05,
		category: 'base'
	},
	{
		id: 'mc-scd41',
		name: 'Sensirion SCD41',
		role: t('SCD41 module · CO₂, température et humidité', 'SCD41 module · CO₂, temperature and humidity'),
		url: 'https://www.aliexpress.com/item/1005004251901089.html',
		price: 27.38,
		category: 'base',
		warning: t('Bien sélectionner la variante « SCD41 module » (pas SCD40 ni puce nue).', 'Choose the “SCD41 module” variant, not the SCD40 or a bare chip.')
	},
	{
		id: 'mc-ld2410c',
		name: t('HLK-LD2410C (radar mmWave 24 GHz)', 'HLK-LD2410C (24 GHz mmWave radar)'),
		role: t('Présence statique & mouvement (UART 256000 bauds, broches 2,54 mm)', 'Stationary presence and motion (256000 baud UART, 2.54 mm pin pitch)'),
		url: 'https://www.aliexpress.com/item/1005007198006311.html',
		price: 7.59,
		category: 'base',
		warning:
			t(
				'Prendre la variante HLK-LD2410C (broches 2,54 mm compatibles Dupont), pas le LD2410B (1,27 mm nécessitant un câble spécial).',
				'Choose the HLK-LD2410C with Dupont-compatible 2.54 mm pins, not the LD2410B (1.27 mm pitch, special cable required).'
			)
	},
	{
		id: 'mc-bme280',
		name: t('Module GY-BME280-3.3V (I2C)', 'GY-BME280-3.3V module (I2C)'),
		role: t('Température, humidité et pression (compense le SCD41)', 'Temperature, humidity and pressure (for SCD41 compensation)'),
		url: 'https://www.aliexpress.com/item/1005007046158154.html',
		price: 10.68,
		category: 'base',
		warning:
			t(
				'La fiche mélange BME et BMP. Identifiant attendu : 0x60 pour le BME280, 0x58 pour le BMP280 sans humidité. Ce n’est pas l’adresse I²C.',
				'The listing mixes BME and BMP parts. Expect chip ID 0x60 for the BME280 or 0x58 for the BMP280, which cannot measure humidity. This is not the I²C address.'
			)
	},
	{
		id: 'mc-bh1750',
		name: t('BH1750 (module GY-302)', 'BH1750 (GY-302 module)'),
		role: t('Luminosité en lux (I2C 0x23)', 'Light level in lux (I2C 0x23)'),
		url: 'https://www.aliexpress.com/item/1005010446317363.html',
		price: 2.80,
		category: 'base'
	},
	{
		id: 'mc-inmp441',
		name: t('Microphone MEMS I2S INMP441', 'INMP441 I2S MEMS microphone'),
		role: t('Niveau sonore RMS / crête (dB SPL approx.)', 'RMS and peak sound levels (approx. dB SPL)'),
		url: 'https://www.aliexpress.com/item/1005009706170677.html',
		price: 3.70,
		category: 'base'
	},
	{
		id: 'mc-pms5003',
		name: t('Plantower PMS5003 (option particules fines)', 'Plantower PMS5003 (optional particulate sensor)'),
		role: t('PM1.0 / PM2.5 / PM10 (UART 9600, 5 V, logique 3,3 V)', 'PM1.0 / PM2.5 / PM10 (9600 baud UART, 5 V, 3.3 V logic)'),
		url: 'https://www.aliexpress.com/item/32944660534.html',
		price: 20.58,
		category: 'pms',
		warning:
			t(
				'Connecteur 1,25 mm 8 broches : vérifier câble inclus et repérer les broches 1/2/4/5 par position (les couleurs de fils varient). Intervalle ≥ 120 s + TX pour couper le ventilateur (laser ~8000 h).',
				'8-pin, 1.25 mm connector: check that the cable is included. Identify pins 1, 2, 4 and 5 by position, as wire colours vary. Set the interval to at least 120 s and connect TX so the fan can stop (laser life roughly 8,000 h).'
			)
	},
	{
		id: 'mc-breadboard',
		name: t('Breadboard 830 points', '830-point breadboard'),
		role: t('1pc 830point · Plaque d’essai sans soudure', '1pc 830point · Solderless breadboard'),
		price: 6.59,
		url: 'https://www.aliexpress.com/item/1005007345339483.html',
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-dupont',
		name: t('Dupont · 120 fils de 20 cm', 'Dupont · 120 jumper wires, 20 cm'),
		role: t('20cm 3kinds 120pin · M–M, M–F et F–F', '20cm 3kinds 120pin · M–M, M–F and F–F'),
		price: 9.18,
		url: 'https://www.aliexpress.com/item/1005011922899824.html',
		shared: true,
		category: 'accessory',
		warning: t('Pour le bus I²C, prévois des liaisons plus courtes (15 cm maximum).', 'Use shorter wires for the I²C bus (15 cm maximum).')
	},
	{
		id: 'mc-shrink',
		name: t('Gaine thermorétractable · 127 pièces', 'Heat-shrink tubing · 127 pieces'),
		role: t('Assortiment pour isoler les raccords', 'Assorted sizes for insulating splices'),
		url: 'https://www.aliexpress.com/item/1005008146302901.html',
		price: 4.44,
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-pliers',
		name: t('Pince coupante PLATO 170', 'PLATO 170 flush cutters'),
		role: t('1 PCS · Pour couper les pattes et les fils', '1 PCS · For trimming leads and wires'),
		url: 'https://www.aliexpress.com/item/1005004257411917.html',
		price: 4.99,
		shared: true,
		category: 'accessory'
	},
	{
		id: 'mc-kit',
		name: t('Kit de 120 condensateurs', '120-piece capacitor kit'),
		role: t('Lot facultatif si tu n’as pas déjà le condensateur du montage', 'Optional assortment if you do not already have the capacitor'),
		url: 'https://www.aliexpress.com/item/32698239033.html',
		price: 5.79,
		shared: true,
		category: 'kit'
	},
	{
		id: 'mc-psu',
		name: t('Chargeur USB 5 V / 2 A', '5 V / 2 A USB charger'),
		role: t('Déjà disponible · Utiliser un bloc certifié CSA/UL', 'Already on hand · Use a CSA/UL-certified supply'),
		price: null,
		category: 'accessory',
		warning: t(
			'Jamais de 120 V exposé. Ne pas utiliser de HLK-PM01 (600 mA max, trop juste).',
			'Never expose 120 V wiring. Do not use an HLK-PM01: its 600 mA maximum leaves too little headroom.'
		)
	},
	{
		id: 'mc-usb',
		name: t('Câble USB-A → USB-C', 'USB-A to USB-C cable'),
		role: t('Dollarama · Transfert de données indispensable au premier flash', 'Dollarama · Data transfer required for the first flash'),
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-capacitor',
		name: t('Condensateur électrolytique 100–470 µF', '100–470 µF electrolytic capacitor'),
		role: t('Tension nominale ≥ 6,3 V · À prendre dans le lot ou à l’unité', 'Rated for at least 6.3 V · Buy individually or use one from the kit'),
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-case',
		name: t('Boîtier ventilé', 'Vented enclosure'),
		role: t(
			'À prévoir après les essais sur plaque · Filament à apporter pour une impression au Square',
			'Plan for this after breadboard testing · Bring your own filament to print at Le Square'
		),
		price: null,
		category: 'accessory'
	},
	{
		id: 'mc-workshop',
		name: t('Fer, étain et multimètre', 'Soldering iron, solder and multimeter'),
		role: t('Le Square (BAnQ) · Réserver le poste, pas d’achat de soudure 63/37', 'Le Square (BAnQ) · Book a workstation; no need to buy 63/37 solder'),
		url: 'https://square.banq.qc.ca/faq',
		price: null,
		shared: true,
		category: 'workshop'
	}
]);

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

export const MULTICAPTEUR_PINS = bilingual<PinRow[]>(t => [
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
		voltage: t('3,3 V logique', '3.3 V logic'),
		notes: t('256000 bauds, 8N1', '256000 baud, 8N1')
	},
	{
		moduleId: 'ld2410c',
		moduleName: 'LD2410C',
		bus: 'UART2',
		modulePin: 'RX ←',
		espPin: 'GPIO17 (TX2)',
		voltage: t('3,3 V logique', '3.3 V logic'),
		notes: t('256000 bauds, 8N1', '256000 baud, 8N1')
	},
	{
		moduleId: 'bme280',
		moduleName: 'BME280',
		bus: 'I2C',
		modulePin: 'VIN / GND',
		espPin: '3V3 / GND',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('Déporter ≥ 5–10 cm (chaleur)', 'Mount 5–10 cm away from heat sources')
	},
	{
		moduleId: 'bme280',
		moduleName: 'BME280',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('I2C 0x76 (0x77 si SDO=3V3)', 'I2C 0x76 (0x77 if SDO=3V3)')
	},
	{
		moduleId: 'scd41',
		moduleName: 'SCD41',
		bus: 'I2C',
		modulePin: 'VIN / GND',
		espPin: '3V3 / GND',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('Déporter ≥ 5–10 cm + circulation d’air', 'Mount 5–10 cm away and allow airflow')
	},
	{
		moduleId: 'scd41',
		moduleName: 'SCD41',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('I2C 0x62 (bus partagé 100 kHz)', 'I2C 0x62 (shared 100 kHz bus)')
	},
	{
		moduleId: 'bh1750',
		moduleName: 'BH1750 (GY-302)',
		bus: 'I2C',
		modulePin: 'VCC / GND',
		espPin: '3V3 / GND',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('Face à la lumière ambiante', 'Face the ambient light')
	},
	{
		moduleId: 'bh1750',
		moduleName: 'BH1750 (GY-302)',
		bus: 'I2C',
		modulePin: 'SDA / SCL',
		espPin: 'GPIO21 / GPIO22',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('I2C 0x23 (ADDR libre ou GND)', 'I2C 0x23 (ADDR open or tied to GND)')
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'VDD / GND',
		espPin: '3V3 / GND',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('Trou de micro dégagé', 'Keep the microphone port clear')
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'L/R',
		espPin: 'GND',
		voltage: 'GND',
		notes: t('Sélectionne le canal gauche', 'Selects the left channel')
	},
	{
		moduleId: 'inmp441',
		moduleName: 'INMP441',
		bus: 'I2S',
		modulePin: 'WS / SCK / SD',
		espPin: 'GPIO25 / GPIO32 / GPIO33',
		voltage: t('3,3 V', '3.3 V'),
		notes: t('I2S 16 kHz / 32 bits', 'I2S 16 kHz / 32-bit')
	},
	{
		moduleId: 'pms5003',
		moduleName: t('PMS5003 (option)', 'PMS5003 (optional)'),
		bus: 'UART1',
		modulePin: '1 VCC / 2 GND',
		espPin: '5V / GND',
		voltage: '5 V',
		notes: t('~100 mA actif', '~100 mA when active'),
		optional: true
	},
	{
		moduleId: 'pms5003',
		moduleName: t('PMS5003 (option)', 'PMS5003 (optional)'),
		bus: 'UART1',
		modulePin: '4 RX ← / 5 TX →',
		espPin: 'GPIO14 (TX) / GPIO27 (RX)',
		voltage: t('3,3 V logique', '3.3 V logic'),
		notes: t('9600 bauds · TX requis pour couper le ventilateur', '9600 baud · TX required to stop the fan'),
		optional: true
	},
	{
		moduleId: 'pms5003',
		moduleName: t('PMS5003 (option)', 'PMS5003 (optional)'),
		bus: 'UART1',
		modulePin: '3 SET / 6 RESET',
		espPin: t('Non connectés', 'Not connected'),
		voltage: '—',
		notes: t('Pull-up internes sur le module', 'Internal pull-ups on the module'),
		optional: true
	}
]);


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

export const MULTICAPTEUR_TUTORIAL = bilingual<AssemblyStep[]>(t => [
	{
		id: 'mc-tuto-01',
		number: 1,
		phase: t('Préparation', 'Preparation'),
		label: t('Vérifier le matériel', 'Check the parts'),
		title: t('Vérifier le matériel', 'Check the parts'),
		duration: '10 min',
		summary: t(
			'Avant de commencer, repère la carte ESP32 et les cinq capteurs de ton montage.',
			'Before you start, identify the ESP32 board and the five sensors in your build.'
		),
		needs: [t('La plaque d’essai 830 points, les fils Dupont et les barrettes de broches', 'An 830-point breadboard, Dupont jumpers and pin headers'), t('Le câble USB-A → USB-C de données et le chargeur 5 V / 2 A', 'A USB-A to USB-C data cable and a 5 V / 2 A charger'), t('Un condensateur de 100 à 470 µF, prévu pour au moins 6,3 V', 'A 100–470 µF capacitor rated for at least 6.3 V')],
		details: [
			t(
				'Laisse le câble USB **débranché**. Étale les modules côté composants, puis retourne-les pour lire les références. Les couleurs et l’ordre des broches peuvent différer des illustrations.',
				'Leave the USB cable **unplugged**. Lay the modules out component side up, then turn them over to read the markings. Colours and pin order may differ from the illustrations.'
			),
			t(
				'Vérifier les variantes : BME280 marqué **3.3V**, radar **LD2410C** (broches 2,54 mm), SCD41 sur petit module (pas une puce nue).',
				'Check the variants: a BME280 marked **3.3V**, an **LD2410C** radar with 2.54 mm pins and an SCD41 on a breakout board, not a bare chip.'
			),
			t(
				'Sur l’ESP32, repérer les inscriptions **3V3**, **GND**, **5V** (parfois **VIN**) et les GPIO utilisés : 14, 16, 17, 21, 22, 25, 27, 32, 33 (notés `G21`, `IO21` ou `D21` selon la carte).',
				'On the ESP32, locate **3V3**, **GND**, **5V** (sometimes **VIN**) and GPIOs 14, 16, 17, 21, 22, 25, 27, 32 and 33. Depending on the board, GPIO21 may be labelled `G21`, `IO21` or `D21`.'
			),
			t(
				'Toujours câbler d’après l’inscription imprimée sur la carte, jamais d’après la position sur un schéma : l’ordre des broches change selon les modèles.',
				'Always wire by the labels printed on the board, never by position in a diagram. Pin order varies between models.'
			),
			t(
				'Photographier le dessus et le dessous de chaque module : les inscriptions sont plus dures à lire une fois les barrettes soudées.',
				'Photograph both sides of each board. The markings are harder to read once the headers are soldered on.'
			)
		],
		check: [t(
			'Tu as identifié les six cartes et trouvé une barrette mâle pour chaque module qui n’en a pas déjà une.',
			'You have identified all six boards and found a male header for each module that needs one.'
		)],
		troubleshooting: [
			{ problem: t('Le sachet indique BMP280 ou BME280 ?', 'Does the bag say BMP280 or BME280?'), fix: t(
				'Ne te fie pas à la couleur du circuit. Le BMP280 ne mesure pas l’humidité. Le test de l’étape 8 permet de vérifier la référence.',
				'Do not go by the PCB colour. The BMP280 cannot measure humidity. The test in step 8 will identify the chip.'
			) },
			{ problem: t('Les deux rangées de broches ne rentrent pas sur la plaque', 'Both rows of pins will not fit on the breadboard'), fix: t(
				'C’est normal avec cette carte 38 broches. Pose-la à côté et utilise des fils femelle–mâle.',
				'That is normal for this 38-pin board. Put it beside the breadboard and use female-to-male jumpers.'
			) }
		]
	},
	{
		id: 'mc-tuto-02',
		number: 2,
		phase: t('Préparation', 'Preparation'),
		label: t('Souder les barrettes', 'Solder the headers'),
		title: t('Souder les barrettes de broches', 'Solder the pin headers'),
		duration: t('45–60 min sur place', '45–60 min at the lab'),
		summary: t(
			'Une barrette droite te permet de brancher les capteurs sur la plaque d’essai, sans souder les fils.',
			'Straight headers let you plug the sensors into the breadboard without soldering any wires.'
		),
		needs: [
			t(
				'Les modules + leurs barrettes, la breadboard (sert de gabarit), les photos de l’étape 1',
				'Modules and headers, the breadboard as a jig, and the photos from step 1'
			),
			t(
				'Au Square (BAnQ) : réserve un poste de soudure. Le fer, l’étain et le multimètre sont sur place.',
				'At Le Square (BAnQ), book a soldering station. An iron, solder and a multimeter are available there.'
			)
		],
		details: [
			t(
				'À souder : BME280, SCD41, BH1750, INMP441. L’ESP32 et le LD2410C seulement si leurs broches ne sont pas déjà soudées.',
				'Solder the headers on the BME280, SCD41, BH1750 and INMP441. Do the ESP32 and LD2410C only if their headers are not already fitted.'
			),
			t(
				'Astuce gabarit : enfoncer la barrette (côté long) dans la breadboard, poser le module dessus, puis souder. Les broches restent droites et alignées.',
				'Use the breadboard as a jig: insert the long ends of the pins into it, place the module on top and solder. This keeps the pins straight and aligned.'
			),
			t(
				'Mets des lunettes de protection et utilise l’extraction des fumées. Pose la panne du fer contre la première broche **et** la pastille en cuivre. Apporte un peu d’étain à la jonction, pas directement sur le fer.',
				'Wear safety glasses and use the fume extractor. Touch the iron tip to the first pin **and** its copper pad. Feed a little solder into the joint, not directly onto the iron.'
			),
			t(
				'Retire le fil d’étain, puis le fer. Laisse refroidir sans bouger. Vérifie que la barrette est perpendiculaire avant de souder l’autre extrémité, puis les broches restantes.',
				'Remove the solder wire first, then the iron. Hold the board still as it cools. Check that the header is perpendicular before soldering the other end, then the remaining pins.'
			),
			t(
				'Une bonne soudure forme un petit cône qui rejoint la pastille. Vérifie à la loupe qu’aucune boule d’étain ne relie deux broches voisines.',
				'A good joint forms a small cone that flows onto the pad. Use a magnifier to check that no solder bridges adjacent pins.'
			),
			t('INMP441 : ne pas boucher le petit trou du micro avec l’étain.', 'INMP441: keep solder out of the small microphone port.')
		],
		check: [t(
			'Hors tension, multimètre en continuité : une pointe sur VCC, VIN ou VDD et l’autre sur GND. **Aucun bip continu** sur chaque module.',
			'With power off, set the meter to continuity. Touch one probe to VCC, VIN or VDD and the other to GND. You should hear **no continuous beep** on any module.'
		)],
		troubleshooting: [
			{
				problem: t('Bip entre VCC et GND', 'Beep between VCC and GND'),
				fix: t(
					'Pont d’étain entre deux broches : réchauffer et retirer l’excédent avec de la tresse à dessouder.',
					'Check for a solder bridge. Reheat the joint and remove excess solder with desoldering braid.'
				)
			}
		],
		warning: t(
			'Travaille hors tension. Ne branche rien si le multimètre sonne en continu entre l’alimentation et la masse.',
			'Work with power disconnected. Do not apply power if the meter beeps continuously between supply and ground.'
		)
	},
	{
		id: 'mc-tuto-03',
		number: 3,
		phase: t('Préparation', 'Preparation'),
		label: t('Préparer ESPHome', 'Set up ESPHome'),
		title: t('Installer ESPHome et préparer les fichiers', 'Install ESPHome and prepare the files'),
		duration: '15 min',
		summary: t(
			'Créer les secrets et un petit fichier par pièce qui reprend la config commune.',
			'Create a secrets file and a short configuration for each room that includes the shared settings.'
		),
		needs: [t('Ordinateur avec le repo `hardware` cloné', 'A computer with a local clone of the `hardware` repository'), t('Nom et mot de passe du Wi-Fi', 'Wi-Fi network name and password')],
		details: [
			t(
				'Dans un terminal à la racine du dépôt, installe ESPHome avec `uv tool install esphome` ou ouvre un environnement `nix-shell -p esphome openssl` sous NixOS. Vérifie avec `esphome version` que la version est au moins 2026.11.',
				'Open a terminal at the repository root. Install ESPHome with `uv tool install esphome` or use `nix-shell -p esphome openssl` on NixOS. Run `esphome version` and check for version 2026.11 or later.'
			),
			t(
				'Linux : ajouter ton utilisateur au groupe `dialout` puis te reconnecter, sinon le port USB est refusé.',
				'On Linux, add your user to the `dialout` group and sign in again to get access to the USB serial port.'
			),
			t(
				'Lance le bloc ci-dessous. Il crée les fichiers manquants sans écraser ceux qui existent. Garde ce terminal dans le dossier `firmware` pour les étapes suivantes.',
				'Run the commands below. They create missing files without overwriting existing ones. Keep this terminal in the `firmware` directory for the next steps.'
			),
			t(
				'Ouvre `secrets.yaml` dans ton éditeur. Pour une première installation, remplace les trois exemples par le nom du Wi-Fi (`wifi_ssid`), son mot de passe (`wifi_password`) et la clé générée (`api_key`). Si tu as déjà une clé configurée, conserve-la.',
				'Open `secrets.yaml` in your editor. For a new installation, replace the three examples with your network name (`wifi_ssid`), password (`wifi_password`) and generated key (`api_key`). Keep any key you have already configured.'
			),
			t('Le Wi-Fi doit être en **2,4 GHz** : l’ESP32 ne voit pas les réseaux 5 GHz.', 'Use **2.4 GHz** Wi-Fi. The ESP32 cannot see 5 GHz networks.'),
			t(
				'`salon.yaml` fixe le nom de la pièce et inclut `multicapteur.yaml`. Pour voir le scan I²C pendant les essais, le bloc `logger` active `DEBUG` dans le fichier de la pièce. Si le fichier existait déjà, vérifie que ce bloc est présent.',
				'`salon.yaml` sets the room name and includes `multicapteur.yaml`. The `logger` section enables `DEBUG` in the room file so you can see the I²C scan during testing. If the file already existed, check that this section is present.'
			),
			t(
				'Une fois `secrets.yaml` rempli, lancer `esphome config salon.yaml`.',
				'Once you have filled in `secrets.yaml`, run `esphome config salon.yaml`.'
			)
		],
		commandAfter: 3,
		command: `cd projects/multicapteur-esp32/firmware && {
cp -n secrets.yaml.example secrets.yaml
openssl rand -base64 32        # ${t('clé à coller dans api_key', 'paste this key into api_key')}

test -e salon.yaml || cat > salon.yaml <<'YAML'
substitutions:
  room: salon
  friendly_room: "${t('Salon', 'Living room')}"

logger:
  level: DEBUG

packages:
  multicapteur: !include multicapteur.yaml
YAML
}`,
		check: [t(
			'`esphome config salon.yaml` affiche `name: multicapteur-salon` et se termine par `Configuration is valid!`.',
			'`esphome config salon.yaml` shows `name: multicapteur-salon` and ends with `Configuration is valid!`.'
		)],
		warning: t(
			'Ne publie pas secrets.yaml ni la clé affichée. Ne flashe jamais le fichier partagé multicapteur.yaml directement.',
			'Do not publish secrets.yaml or the key shown in the terminal. Never flash the shared multicapteur.yaml file directly.'
		)
	},
	{
		id: 'mc-tuto-04',
		number: 4,
		phase: t('Carte seule', 'Board only'),
		label: t('Premier flash USB', 'First USB flash'),
		title: t('Flasher l’ESP32 seul en USB', 'Flash the ESP32 over USB with no sensors attached'),
		duration: '15–20 min',
		summary: t(
			'Valider la carte, le câble, le Wi-Fi et le firmware avant de câbler quoi que ce soit.',
			'Check the board, cable, Wi-Fi and firmware before wiring anything.'
		),
		details: [
			t(
				'Brancher l’ESP32 **seul** à l’ordinateur avec le câble USB-C (câble data).',
				'Connect **only the ESP32** to your computer using a USB-C data cable.'
			),
			t(
				'Lancer `esphome run salon.yaml` et choisir le port série (`/dev/ttyUSB0` en général).',
				'Run `esphome run salon.yaml` and select the serial port (usually `/dev/ttyUSB0`).'
			),
			t(
				'La première compilation télécharge la chaîne esp-idf : compter plusieurs minutes.',
				'The first build downloads the esp-idf toolchain. Allow several minutes.'
			),
			t(
				'Après le flash, les logs défilent. `Ctrl+C` quitte les logs, l’ESP32 continue de tourner.',
				'After flashing, the logs start scrolling. Press `Ctrl+C` to exit the log viewer. The ESP32 keeps running.'
			)
		],
		commandAfter: 2,
		command: `esphome run salon.yaml`,
		check: [
			t(
				'Les logs montrent la connexion Wi-Fi et une adresse IP (noter l’IP).',
				'The logs show the Wi-Fi connection and an IP address. Make a note of it.'
			),
			t(
				'`Results from bus scan:` suivi de `Found no devices` : normal, rien n’est branché.',
				'`Results from bus scan:` followed by `Found no devices` is normal with nothing connected.'
			),
			t(
				'Des erreurs pour BME280, SCD41, BH1750 ou LD2410 sont normales à cette étape.',
				'Errors for the BME280, SCD41, BH1750 or LD2410 are expected at this stage.'
			)
		],
		troubleshooting: [
			{
				problem: t('Aucun port série proposé', 'No serial port listed'),
				fix: t(
					'Câble « charge seule » : en essayer un autre. Vérifier `ls /dev/ttyUSB*` et le groupe `dialout`.',
					'Your cable may be charge-only. Try another one. Check `ls /dev/ttyUSB*` and your `dialout` group membership.'
				)
			},
			{
				problem: t('Bloqué sur `Connecting....`', 'Stuck on `Connecting....`'),
				fix: t(
					'Maintenir le bouton **BOOT** de l’ESP32 au début du flash, relâcher quand l’écriture démarre.',
					'Hold **BOOT** on the ESP32 when you start flashing. Release it when writing begins.'
				)
			},
			{
				problem: t('Le Wi-Fi ne se connecte pas', 'Wi-Fi will not connect'),
				fix: t(
					'Vérifier SSID et mot de passe dans `secrets.yaml` et que le réseau est en 2,4 GHz.',
					'Check the SSID and password in `secrets.yaml` and make sure the network is on 2.4 GHz.'
				)
			}
		]
	},
	{
		id: 'mc-tuto-05',
		number: 5,
		phase: t('Carte seule', 'Board only'),
		label: 'Home Assistant',
		title: t('Ajouter l’appareil dans Home Assistant', 'Add the device to Home Assistant'),
		duration: '5 min',
		summary: t(
			'L’adopter maintenant permet de voir chaque capteur apparaître au fur et à mesure du câblage.',
			'Add it now so you can watch each sensor come online as you wire it.'
		),
		details: [
			t(
				'Ouvre Home Assistant sur le même réseau. Dans **Paramètres → Appareils et services**, repère la carte ESPHome `multicapteur-salon` et clique sur **Configurer**.',
				'Open Home Assistant on the same network. Go to **Settings → Devices & services**, find the ESPHome card for `multicapteur-salon` and click **Configure**.'
			),
			t(
				'Si rien n’apparaît, choisis **Ajouter une intégration → ESPHome**. Indique l’adresse IP notée à l’étape 4 et le port `6053`.',
				'If it is not listed, choose **Add integration → ESPHome**. Enter the IP address from step 4 and port `6053`.'
			),
			t(
				'Quand Home Assistant demande la clé de chiffrement, copie uniquement la valeur de `api_key` sans guillemets depuis `secrets.yaml`. Choisis la pièce Salon et ouvre la fiche de l’appareil.',
				'When Home Assistant asks for the encryption key, copy only the value of `api_key` from `secrets.yaml`, without the quotes. Choose the living room (Salon) and open the device page.'
			),
			t(
				'Attends le premier relevé des diagnostics (environ 60 s). Garde cette fiche ouverte pendant le montage.',
				'Wait for the first diagnostics update (about 60 s). Keep the device page open while assembling the unit.'
			)
		],
		check: [
			t(
				'L’appareil **Multicapteur Salon** est en ligne avec Signal WiFi, Uptime et Heap libre.',
				'**Multisensor Living room** is online and reports Wi-Fi signal, uptime and free heap memory.'
			),
			t(
				'Les autres capteurs sont « Inconnu » ou « Indisponible » : normal, ils ne sont pas encore câblés.',
				'The other sensors show “Unknown” or “Unavailable”. This is normal until you connect them.'
			)
		]
	},
	{
		id: 'mc-tuto-06',
		number: 6,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('Alimentation', 'Power supply'),
		title: t('Préparer la breadboard : rails 3,3 V, 5 V et GND', 'Set up the breadboard: 3.3 V, 5 V and GND rails'),
		duration: '10 min',
		summary: t('Distribuer les alimentations une fois pour toutes avant d’ajouter les capteurs.', 'Set up power distribution before adding any sensors.'),
		details: [
			t(
				'L’ESP32 38 broches est trop large pour la breadboard : le poser à côté et relier ses broches à la breadboard avec des câbles Dupont **femelle → mâle**.',
				'The 38-pin ESP32 is too wide for the breadboard. Place it alongside and connect its pins to the breadboard with **female-to-male** Dupont jumpers.'
			),
			t(
				'Les longs rails latéraux distribuent le courant. Au centre, les trous sont reliés par groupes de cinq de chaque côté de la fente. Si les rails sont coupés au milieu, reste sur la même moitié ou relie les deux segments de chaque rail séparément.',
				'The long side rails distribute power. In the middle, groups of five holes are connected on each side of the gap. If the rails are split halfway along, stay on one half or bridge the two sections of each rail separately.'
			),
			t(
				'Utilise toujours la même couleur : rouge pour 3V3, orange pour 5V, noir pour GND (la masse commune).',
				'Keep the colours consistent: red for 3V3, orange for 5V and black for GND (common ground).'
			),
			t(
				'Rail **+ du haut = 3V3** (broche 3V3 de l’ESP32). Rail **+ du bas = 5V** (broche 5V/VIN). Les deux rails **−** sur GND, reliés entre eux.',
				'**Top + rail = 3V3** (ESP32 3V3 pin). **Bottom + rail = 5V** (5V/VIN pin). Connect both **−** rails to GND and bridge them together.'
			),
			t(
				'Marquer le rail 5 V (ruban adhésif « 5V ») pour ne jamais y brancher un capteur 3,3 V.',
				'Label the 5 V rail with “5V” tape so you never connect a 3.3 V sensor to it.'
			),
			t(
				'Place le condensateur 100–470 µF entre 3V3 et GND : patte courte / bande « − » côté GND. Vérifie visuellement chaque trajet avant de rebrancher l’USB.',
				'Fit the 100–470 µF capacitor across 3V3 and GND, with the short lead and “−” stripe towards GND. Visually trace every connection before plugging USB back in.'
			),
			t(
				'Effectue les contrôles ci-dessous, puis débranche à nouveau l’USB. Réserve deux groupes de cinq trous distincts pour les signaux SDA et SCL.',
				'Run the checks below, then unplug USB again. Reserve two separate groups of five holes for SDA and SCL.'
			)
		],
		check: [
			t(
				'Vérifie au multimètre les rails 3,3 V et 5 V par rapport à GND. Sur certains DevKit, VIN n’est pas une sortie 5 V exploitable depuis l’USB. Si la tension chute ou si la sortie n’est pas documentée pour cette charge, ne branche pas le radar ni le PMS sur ce rail.',
				'Measure the 3.3 V and 5 V rails relative to GND. On some DevKits, VIN is not a usable 5 V output when powered over USB. If the voltage drops or the output is not rated for this load, do not connect the radar or PMS to that rail.'
			),
			t(
				'L’ESP32 démarre toujours normalement (LED allumée, appareil en ligne dans Home Assistant).',
				'The ESP32 still starts normally (LED lit, device online in Home Assistant).'
			)
		],
		warning: t(
			'Un condensateur électrolytique monté à l’envers chauffe et peut éclater : bande « − » vers GND.',
			'A reversed electrolytic capacitor can overheat and burst. The “−” stripe goes to GND.'
		)
	},
	{
		id: 'mc-tuto-07',
		number: 7,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('BH1750 · Luminosité', 'BH1750 · Light'),
		module: 'bh1750',
		title: t('Brancher le BH1750 et mesurer la lumière', 'Connect the BH1750 and measure light'),
		duration: '10 min',
		summary: t(
			'Ce premier module permet de tester le bus I²C : deux fils partagés pour les données (SDA) et l’horloge (SCL).',
			'Use this first module to test the I²C bus. It shares two lines with the other devices: data (SDA) and clock (SCL).'
		),
		details: [
			t(
				'Enfiche le module en plaçant chaque broche dans un groupe de trous différent. Laisse la face sensible à la lumière visible et la broche **ADDR libre**.',
				'Insert the module with each pin in a separate group of holes. Keep the light-sensitive face exposed and **leave ADDR open**.'
			),
			t(
				'Relie les deux groupes réservés à GPIO21 et GPIO22. Pars de ces groupes vers SDA et SCL du capteur. Les deux capteurs suivants se brancheront en parallèle ici.',
				'Connect the two reserved groups to GPIO21 and GPIO22, then run wires from those groups to SDA and SCL respectively. The next two sensors will connect here in parallel.'
			),
			t(
				'Ajoute VCC et GND selon le schéma. Le kit Dupont contient des fils de 20 cm. Pour le bus I²C, utilise plutôt des cavaliers courts (15 cm maximum) et rapproche les modules de la plaque.',
				'Connect VCC and GND as shown. The Dupont kit contains 20 cm jumpers. For I²C, use shorter jumpers (15 cm maximum) and move the modules closer to the breadboard.'
			)
		],
		command: `esphome logs salon.yaml`,
		check: [
			t('Logs : `Found device at address 0x23`.', 'Logs: `Found device at address 0x23`.'),
			t(
				'Home Assistant : Luminosité baisse quand tu caches le capteur avec la main.',
				'Home Assistant: the light reading drops when you cover the sensor with your hand.'
			)
		],
		troubleshooting: [
			{ problem: '`Found no devices`', fix: t(
				'SDA/SCL inversés ou sur le mauvais GPIO, ou VCC pas sur 3V3.',
				'SDA and SCL are swapped or on the wrong GPIOs, or VCC is not connected to 3V3.'
			) },
			{ problem: t('Adresse `0x5C` au lieu de `0x23`', 'Address `0x5C` instead of `0x23`'), fix: t('ADDR est relié à 3V3 : le laisser libre.', 'ADDR is tied to 3V3. Leave it open.') }
		]
	},
	{
		id: 'mc-tuto-08',
		number: 8,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('BME280 · Climat', 'BME280 · Climate'),
		module: 'bme280',
		title: t('BME280 (température, humidité, pression)', 'BME280 (temperature, humidity, pressure)'),
		duration: '10 min',
		summary: t(
			'Réutilise les deux lignes I²C du BH1750. Le BME280 sert aussi de référence de pression au capteur de CO₂.',
			'Reuse the two I²C lines from the BH1750. The BME280 also supplies a pressure reference for the CO₂ sensor.'
		),
		details: [
			t(
				'Laisse le BH1750 en place. Déporte le BME280 de 5 à 10 cm de l’ESP32 pour ne pas mesurer la chaleur de la carte.',
				'Leave the BH1750 in place. Position the BME280 5–10 cm from the ESP32 so heat from the board does not affect the readings.'
			),
			t(
				'Relie SDA au groupe de GPIO21 et SCL à celui de GPIO22. Ajoute la masse et le 3,3 V.',
				'Connect SDA to the GPIO21 group and SCL to the GPIO22 group. Add ground and 3.3 V.'
			),
			t(
				'Version à six broches : vérifie la fiche du module. Pour sélectionner I²C à `0x76`, CSB doit être au niveau haut et SDO au niveau bas. Laisse-les libres seulement si la carte les fixe déjà à ces niveaux.',
				'For a six-pin board, check the module datasheet. To select I²C at `0x76`, CSB must be high and SDO low. Leave these pins open only if the board already holds them at those levels.'
			)
		],
		check: [
			t('Logs : `0x76` apparaît dans le scan, en plus de `0x23`.', 'Logs: the scan shows `0x76` alongside `0x23`.'),
			t(
				'Home Assistant : Température, Humidité et Pression ont des valeurs ; souffler dessus fait monter l’humidité.',
				'Home Assistant: temperature, humidity and pressure all have readings. Breathing on the sensor raises the humidity.'
			)
		],
		troubleshooting: [
			{
				problem: t(
					'`0x76` dans le scan mais `Wrong chip ID or no response` pour le BME280',
					'The scan shows `0x76`, but the BME280 reports `Wrong chip ID or no response`'
				),
				fix: t(
					'Vérifie les fils et la référence. Un identifiant de puce `0x58` au lieu de `0x60` indique un BMP280 sans humidité. Dans ce cas, remplace le module par un BME280.',
					'Check the wiring and part number. Chip ID `0x58` instead of `0x60` means it is a BMP280 with no humidity sensor. Replace it with a BME280.'
				)
			},
			{
				problem: t('Le scan affiche `0x77`', 'The scan shows `0x77`'),
				fix: t(
					'Ajouter `bme280_address: "0x77"` sous `substitutions:` dans `salon.yaml` (cette pièce seulement), puis `esphome run salon.yaml`.',
					'Add `bme280_address: "0x77"` under `substitutions:` in `salon.yaml` (this room only), then run `esphome run salon.yaml`.'
				)
			}
		]
	},
	{
		id: 'mc-tuto-09',
		number: 9,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: 'SCD41 · CO₂',
		module: 'scd41',
		title: t('Ajouter le SCD41 pour mesurer le CO₂', 'Add the SCD41 to measure CO₂'),
		duration: t('10 min + 2 min d’attente', '10 min + 2 min wait'),
		summary: t(
			'C’est le dernier module du bus I²C. Le SCD41 effectue une mesure toutes les 30 secondes en mode basse consommation.',
			'This is the last device on the I²C bus. In low-power mode, the SCD41 takes a reading every 30 seconds.'
		),
		details: [
			t(
				'Place le module à l’air libre, à 5–10 cm des sources de chaleur. Ne touche pas la membrane blanche et ne la recouvre pas.',
				'Place the module in free air, 5–10 cm from heat sources. Do not touch or cover the white membrane.'
			),
			t(
				'Branche SDA et SCL sur les mêmes groupes que les deux autres modules. Relie GND et VIN (ou VCC) aux rails du haut. Vérifie le sens du condensateur avant la remise sous tension.',
				'Connect SDA and SCL to the same groups as the other two modules. Wire GND and VIN (or VCC) to the top rails. Check capacitor polarity before restoring power.'
			)
		],
		check: [
			t('Logs : `0x62` apparaît dans le scan, avec `0x23` et `0x76`.', 'Logs: the scan shows `0x62` alongside `0x23` and `0x76`.'),
			t(
				'Home Assistant : CO2 apparaît après environ 1 min (une mesure toutes les 30 s), typiquement 400–1000 ppm.',
				'Home Assistant: CO₂ appears after about a minute (one reading every 30 s), typically at 400–1,000 ppm.'
			),
			t(
				'Reste quelques instants à proximité, sans souffler directement sur la membrane. La mesure doit réagir à l’air expiré, puis diminuer quand tu aères.',
				'Stay nearby for a moment without blowing directly onto the membrane. The reading should respond to your breath, then fall when you air out the room.'
			)
		],
		troubleshooting: [
			{ problem: t('Pas de `0x62`', 'No `0x62`'), fix: t('Revoir les 4 fils du SCD41.', 'Recheck all four SCD41 wires.') },
			{
				problem: t('L’ESP32 redémarre (Uptime revient à 0)', 'The ESP32 reboots (uptime drops to zero)'),
				fix: t(
					'Vérifier le condensateur de l’étape 6 et raccourcir les fils I2C (≤ 15 cm).',
					'Check the capacitor from step 6 and shorten the I2C wires to 15 cm or less.'
				)
			}
		]
	},
	{
		id: 'mc-tuto-10',
		number: 10,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('INMP441 · Son', 'INMP441 · Sound'),
		module: 'inmp441',
		title: t('INMP441 (niveau sonore)', 'INMP441 (sound level)'),
		duration: '10 min',
		summary: t(
			'Le microphone utilise son propre bus audio I²S, indépendant du bus I²C. Il mesure un niveau sonore en dB, pas une valeur certifiée en dBA.',
			'The microphone uses its own I²S audio bus, separate from I²C. It gives a sound level in dB, not a certified dBA reading.'
		),
		details: [
			t('VDD → rail 3V3, GND → GND, **L/R → GND** (obligatoire).', 'VDD → 3V3 rail, GND → GND, **L/R → GND** (required).'),
			t(
				'Relie WS (sélection du canal) à GPIO25, SCK (horloge) à GPIO32 et SD (données) à GPIO33. Ne confonds pas SCK avec SCL du bus I²C.',
				'Connect WS (word select) to GPIO25, SCK (clock) to GPIO32 and SD (data) to GPIO33. Do not confuse SCK with SCL on the I²C bus.'
			),
			t(
				'Garde le trou du micro dégagé, y compris s’il se trouve dessous. Un fil maintient L/R à la masse pour capter sur le canal gauche.',
				'Keep the microphone port clear, even if it is on the underside. A jumper holds L/R at ground to select the left channel.'
			)
		],
		check: [
			t(
				'Home Assistant : Niveau sonore moyen et crête se mettent à jour toutes les ~30 s.',
				'Home Assistant: average and peak sound levels update about every 30 s.'
			),
			t(
				'Taper dans les mains près du micro : la crête suivante monte nettement.',
				'Clap near the microphone. The next peak should be noticeably higher.'
			)
		],
		troubleshooting: [
			{
				problem: t('Valeur figée ou très basse', 'Reading is stuck or very low'),
				fix: t(
					'L/R pas relié à GND, SD et SCK inversés, ou trou du micro bouché.',
					'Check for an ungrounded L/R pin, swapped SD and SCK wires or a blocked microphone port.'
				)
			}
		]
	},
	{
		id: 'mc-tuto-11',
		number: 11,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('LD2410C · Présence', 'LD2410C · Presence'),
		module: 'ld2410c',
		title: t('LD2410C (présence) : sur le rail 5 V', 'LD2410C (presence): use the 5 V rail'),
		duration: '10 min',
		summary: t(
			'Le radar est alimenté en 5 V. Ses données passent par deux lignes série UART en logique 3,3 V, à 256 000 bauds.',
			'The radar runs on 5 V. Its two UART data lines use 3.3 V logic at 256,000 baud.'
		),
		details: [
			t('VCC → rail **5V**, GND → GND.', 'VCC → **5V** rail, GND → GND.'),
			t(
				'TX et RX se croisent : **TX du radar → GPIO16**, **RX du radar ← GPIO17**. OUT non connecté.',
				'Cross TX and RX: **radar TX → GPIO16**, **radar RX ← GPIO17**. Leave OUT disconnected.'
			),
			t('Orienter le radar vers la pièce, rien de métallique devant.', 'Aim the radar into the room with no metal in front of it.')
		],
		check: [
			t(
				'Home Assistant : Présence s’active quand tu es devant le radar et se désactive quelques secondes après ton départ.',
				'Home Assistant: presence turns on when you stand in front of the radar and off a few seconds after you leave.'
			),
			t('Distance détection varie quand tu t’approches ou t’éloignes.', 'Detection distance changes as you move closer or farther away.')
		],
		troubleshooting: [
			{ problem: t('Aucune donnée du radar', 'No radar data'), fix: t('TX/RX non croisés : inverser les fils sur GPIO16 et GPIO17.', 'TX and RX are not crossed. Swap the wires on GPIO16 and GPIO17.') },
			{
				problem: t('Présence toujours détectée', 'Presence always detected'),
				fix: t(
					'Ventilateur, rideau ou pièce voisine dans le champ : régler à l’étape 14.',
					'The radar may pick up a fan, curtains or movement in the next room. Adjust it in step 14.'
				)
			}
		],
		warning: t(
			'Seuls le LD2410C et le PMS5003 vont sur le 5 V. Du 5 V sur SCD41, BME280, BH1750 ou INMP441 les détruit.',
			'Only the LD2410C and PMS5003 use 5 V. Feeding 5 V to the SCD41, BME280, BH1750 or INMP441 can destroy them.'
		)
	},
	{
		id: 'mc-tuto-12',
		number: 12,
		phase: t('Câblage des capteurs', 'Sensor wiring'),
		label: t('PMS5003 · Particules', 'PMS5003 · Particles'),
		module: 'pms5003',
		optional: true,
		title: t('PMS5003 (particules fines, option)', 'PMS5003 (optional fine particle sensor)'),
		duration: '15 min',
		summary: t('À faire seulement si le PMS5003 a été acheté.', 'Only do this step if you bought a PMS5003.'),
		details: [
			t(
				'Ouvrir `salon.yaml` et ajouter sous `packages:` la ligne ci-dessous, sans toucher au reste (seulement dans les pièces qui ont le capteur).',
				'In `salon.yaml`, add the line below under `packages:` without changing anything else. Only do this for rooms with the sensor.'
			),
			t(
				'Câbler par **position** sur le connecteur (les couleurs varient) : 1 sur 5V, 2 sur GND, 4 RX ← GPIO14, 5 TX → GPIO27. Laisser 3, 6, 7 et 8 libres.',
				'Wire by **pin position**, not by colour: pin 1 to 5V, 2 to GND, 4 RX ← GPIO14, 5 TX → GPIO27. Leave pins 3, 6, 7 and 8 disconnected.'
			),
			t(
				'Vérifie le câblage, rebranche l’alimentation USB, puis valide avec `esphome config salon.yaml`. Lance `esphome run salon.yaml` et choisis la mise à jour Wi-Fi (OTA).',
				'Check the wiring, reconnect USB power and validate with `esphome config salon.yaml`. Run `esphome run salon.yaml` and select the over-the-air Wi-Fi update (OTA).'
			)
		],
		commandAfter: 1,
		filename: 'salon.yaml',
		command: `# salon.yaml: ${t('ajouter cette ligne sous packages: (ne rien supprimer d’autre)', 'add this line under packages: (keep all other entries)')}
  pms5003: !include pms5003.yaml`,
		check: [t(
			'Le ventilateur tourne ~30 s toutes les 2 min ; PM1.0, PM2.5 et PM10 apparaissent dans Home Assistant.',
			'The fan runs for about 30 s every 2 min. PM1.0, PM2.5 and PM10 appear in Home Assistant.'
		)]
	},
	{
		id: 'mc-tuto-13',
		number: 13,
		phase: t('Finalisation', 'Finishing up'),
		label: t('Test de 24 h', '24-hour test'),
		title: t('Test d’endurance de 24 h', '24-hour endurance test'),
		duration: '24 h',
		summary: t(
			'Vérifier que Bluetooth + micro + Wi-Fi tiennent dans la RAM sur la durée.',
			'Check that the board has enough RAM to keep Bluetooth, the microphone and Wi-Fi running together.'
		),
		details: [
			t(
				'Une fois les capteurs validés, enlève le bloc `logger` ajouté dans `salon.yaml` pour retrouver le niveau `INFO` de la configuration commune. Lance `esphome config salon.yaml` puis `esphome run salon.yaml` et choisis le Wi-Fi.',
				'Once you have checked the sensors, remove the `logger` section you added to `salon.yaml` to restore the shared `INFO` level. Run `esphome config salon.yaml`, then `esphome run salon.yaml` and choose Wi-Fi.'
			),
			t('Laisser tourner tout le montage sur le chargeur 5 V 2 A définitif.', 'Leave the complete build running on its permanent 5 V / 2 A charger.'),
			t(
				'Dans Home Assistant, ouvre la fiche de l’appareil et note les valeurs **Uptime** (durée depuis le démarrage) et **Heap libre** (mémoire disponible).',
				'In Home Assistant, open the device page and note **Uptime** (time since boot) and **Free heap** (available memory).'
			),
			t(
				'Après 24 h, ouvre l’historique de ces deux entités. Cherche une chute brutale de la durée ou une baisse continue de la mémoire, plutôt que de petites variations normales.',
				'After 24 hours, open the history of both entities. Look for sudden drops in uptime or a steady decline in free memory, not the usual small fluctuations.'
			)
		],
		check: [t('Uptime n’est jamais retombé à 0 et Heap libre reste stable.', 'Uptime never dropped to zero and free heap memory stayed stable.')],
		troubleshooting: [
			{
				problem: t('Redémarrages ou Heap libre qui baisse', 'Reboots or declining free heap memory'),
				fix: t(
					'Vérifie d’abord l’alimentation et le condensateur. Si le problème persiste, réduis `connection_slots` de 3 à 2 puis à 1 dans le fichier partagé, recompile et refais le test après chaque changement.',
					'Check the power supply and capacitor first. If the problem persists, reduce `connection_slots` from 3 to 2, then 1 in the shared file. Rebuild and repeat the test after each change.'
				)
			}
		]
	},
	{
		id: 'mc-tuto-14',
		number: 14,
		phase: t('Finalisation', 'Finishing up'),
		label: 'Calibration',
		title: t('Calibrer température, CO2, son et radar', 'Calibrate temperature, CO₂, sound and radar'),
		duration: t('1 h + 1 semaine d’observation', '1 h + 1 week of observation'),
		summary: t(
			'Ajuster les réglages pièce par pièce dans `salon.yaml`, puis reflasher en OTA.',
			'Adjust the settings for each room in its own file, such as `salon.yaml`, then flash over the air.'
		),
		details: [
			t(
				'Température : après 1 h en position finale, compare **Température SCD41** à un thermomètre fiable placé à côté. Ajoute l’écart (mesure moins référence) à `scd_temp_offset`. Exemple : 21,5 °C au lieu de 22 °C → 4,0 − 0,5 = **3,5**.',
				'Temperature: after an hour in the final position, compare **SCD41 temperature** with a reliable thermometer alongside it. Add the difference (reading minus reference) to `scd_temp_offset`. Example: 21.5 °C instead of 22 °C → 4.0 − 0.5 = **3.5**.'
			),
			t(
				'Son : compare le niveau moyen sur 30 s à un sonomètre. Si le micro surestime de 2 dB, diminue `spl_offset` de 120 à **118**. Sans référence, conserve le réglage et compare seulement les variations.',
				'Sound: compare the 30 s average with a sound level meter. If the microphone reads 2 dB high, reduce `spl_offset` from 120 to **118**. Without a reference, keep the setting and compare changes only.'
			),
			t(
				'Ajouter ces deux réglages sous `substitutions:` dans `salon.yaml`, à côté des lignes existantes (ex. `bme280_address`) : ils remplacent ceux de `multicapteur.yaml` pour cette pièce seulement.',
				'Add both settings under `substitutions:` in `salon.yaml` alongside existing entries such as `bme280_address`. They override the values in `multicapteur.yaml` for this room only.'
			),
			t(
				'CO₂ : aère la pièce chaque semaine pour exposer le SCD41 à l’air extérieur. Si ce n’est pas possible, désactive la calibration automatique (`automatic_self_calibration: false` dans le bloc `scd4x` de la configuration commune) et prévois une calibration manuelle. Cette modification concerne toutes les pièces recompilées.',
				'CO₂: air out the room every week to expose the SCD41 to outdoor air. If this is not possible, disable automatic calibration (`automatic_self_calibration: false` in the shared `scd4x` section) and plan for manual calibration. This change applies to every room you rebuild.'
			),
			t(
				'Radar : si la présence est détectée à travers une cloison, éloigne le module du mur, réoriente-le et refais le test pièce vide. Écarte les rideaux et les ventilateurs de son champ.',
				'Radar: if it detects people through a partition, move it away from the wall, adjust its aim and repeat the empty-room test. Keep curtains and fans out of its field of view.'
			),
			t(
				'Valide avec `esphome config salon.yaml`, puis lance `esphome run salon.yaml` en Wi-Fi. Attends une heure et compare à nouveau les mesures.',
				'Validate with `esphome config salon.yaml`, then run `esphome run salon.yaml` over Wi-Fi. Wait an hour and compare the readings again.'
			)
		],
		check: [t(
			'Les valeurs restent proches des références et le radar ne déclenche plus depuis la pièce voisine.',
			'Readings stay close to the references and the radar no longer triggers from the next room.'
		)],
		commandAfter: 3,
		filename: 'salon.yaml',
		command: `# salon.yaml: ${t('ajouter ces lignes sous substitutions: (valeurs d’exemple, ne rien supprimer d’autre)', 'add these lines under substitutions: (example values; keep all other entries)')}
  scd_temp_offset: "3.5"
  spl_offset: "118.0"`
	},
	{
		id: 'mc-tuto-15',
		number: 15,
		phase: t('Finalisation', 'Finishing up'),
		label: t('Mise en boîtier', 'Enclosure'),
		title: t('Mise en boîtier et installation', 'Fit the enclosure and install the unit'),
		duration: '30–60 min',
		summary: t('Placer chaque capteur là où il mesure juste, sans chaleur parasite.', 'Position each sensor for accurate readings, away from unwanted heat.'),
		details: [
			t(
				'BME280 et SCD41 au bout de fils de 5–10 cm, dans une zone aérée, loin de l’ESP32, du LD2410C et du PMS5003 (ils chauffent).',
				'Mount the BME280 and SCD41 on 5–10 cm leads in a ventilated area, away from the heat of the ESP32, LD2410C and PMS5003.'
			),
			t(
				'LD2410C face à la pièce, derrière du plastique fin (PLA/PETG), jamais derrière du métal.',
				'Aim the LD2410C into the room through thin plastic (PLA or PETG), never through metal.'
			),
			t(
				'BH1750 face à la lumière ambiante ; trou du micro INMP441 dégagé.',
				'Face the BH1750 towards ambient light and keep the INMP441 microphone port clear.'
			),
			t(
				'Sur la plaque d’essai : chargeur USB 5 V certifié. Sur le PCB MC-A : entrée J9 seule, jamais d’USB sur le DevKit installé. Les mises à jour suivantes se font en OTA (`esphome run salon.yaml`).',
				'On the breadboard, use a certified 5 V USB charger. On the MC-A PCB, use J9 only. Never connect USB to the installed DevKit. Use OTA for subsequent updates (`esphome run salon.yaml`).'
			)
		],
		check: [t(
			'Après 1 h dans le boîtier, les valeurs restent cohérentes avec celles de la breadboard (refaire l’étape 14 si la température a dérivé).',
			'After an hour in the enclosure, readings are still consistent with the breadboard results. Repeat step 14 if the temperature has drifted.'
		)]
	},
	{
		id: 'mc-tuto-16',
		number: 16,
		phase: t('Finalisation', 'Finishing up'),
		label: t('Autre pièce', 'Another room'),
		optional: true,
		title: t('Unité suivante (autre pièce)', 'Next unit (another room)'),
		duration: t('15 min + montage', '15 min + assembly'),
		summary: t(
			'Chaque pièce a son propre fichier et donc son propre nom dans Home Assistant.',
			'Each room has its own file and therefore a unique device name in Home Assistant.'
		),
		details: [
			t(
				'Créer `chambre.yaml` avec le bloc ci-dessous (repartir de zéro : les réglages de calibration de `salon.yaml` ne valent que pour le salon).',
				'Create `chambre.yaml` with the commands below. Start fresh: the calibration settings in `salon.yaml` apply only to the living room.'
			),
			t(
				'Vérifier : `esphome config chambre.yaml` doit afficher `name: multicapteur-chambre`.',
				'Check that `esphome config chambre.yaml` shows `name: multicapteur-chambre`.'
			),
			t(
				'Brancher le nouvel ESP32 seul en USB et lancer `esphome run chambre.yaml`.',
				'Connect the new ESP32 on its own over USB and run `esphome run chambre.yaml`.'
			),
			t(
				'Refaire les étapes 5 à 15 en remplaçant `salon.yaml` par `chambre.yaml` dans **toutes** les commandes (sinon les logs et les mises à jour visent l’unité du salon).',
				'Repeat steps 5–15, replacing `salon.yaml` with `chambre.yaml` in **every** command. Otherwise, logs and updates will target the living room unit.'
			),
			t(
				'Ne jamais flasher deux unités avec le même fichier : elles auraient le même nom et se remplaceraient dans Home Assistant.',
				'Never flash two units with the same file. They would share a name and replace each other in Home Assistant.'
			)
		],
		commandAfter: 1,
		command: `test -e chambre.yaml || cat > chambre.yaml <<'YAML'
substitutions:
  room: chambre
  friendly_room: "${t('Chambre', 'Bedroom')}"

logger:
  level: DEBUG

packages:
  multicapteur: !include multicapteur.yaml
YAML`,
		check: [t(
			'`esphome config chambre.yaml` affiche `name: multicapteur-chambre`, et une entité « Multicapteur Chambre » distincte apparaît dans Home Assistant.',
			'`esphome config chambre.yaml` shows `name: multicapteur-chambre`, and a separate “Multisensor Bedroom” entity appears in Home Assistant.'
		)]
	}
]);

export type BassinScenarioId = 'C' | 'A2' | 'A1' | 'B' | 'R';

export interface BassinScenario {
	id: BassinScenarioId;
	name: string;
	badge?: string;
	summary: string;
	pros: string[];
	cons: string[];
}

export const BASSIN_SCENARIOS = bilingual<BassinScenario[]>(t => [
	{
		id: 'B',
		name: t('Sonde immergée + piles AA', 'Submerged probe + AA batteries'),
		badge: t('Conseillé · le moins cher à entretenir', 'Recommended · cheapest to maintain'),
		summary: t(
			'La sonde pend dans l’eau et mesure la pression au-dessus d’elle. Quatre piles AA l’alimentent : un coffret, un câble, ni panneau ni potence.',
			'The probe hangs in the water and measures the pressure above it. Four AA cells power it: one enclosure, one cable, no panel and no arm.'
		),
		pros: [
			t('Environ 5 € de piles par an au lieu d’un kit solaire à 147 $ US', 'About €5 of batteries a year instead of a US$147 solar kit'),
			t('Pannes visibles à distance : câble coupé, sonde au sec, piles faibles, silence radio', 'Faults visible remotely: cut cable, dry probe, low batteries, radio silence'),
			t('Au sec quand la vanne est ouverte l’hiver, 15 cm au-dessus de l’eau qui reste', 'Dry when the valve is open in winter, 15 cm above the remaining water')
		],
		cons: [
			t('Les 26 cm du fond ne sont pas mesurés : Home Assistant affiche « Eau sous la sonde »', 'The bottom 26 cm is not measured: Home Assistant shows “Water below probe”'),
			t('La glace peut détruire la sonde si le bassin reste plein par grand froid', 'Ice can destroy the probe if the pond stays full in severe cold'),
			t('Carte NB-B à souder, piles à changer au printemps et à l’automne', 'NB-B board to solder; batteries to change in spring and autumn')
		]
	},
	{
		id: 'R',
		name: t('Sonde immergée + AA rechargeables', 'Submerged probe + rechargeable AA'),
		badge: t('Même carte, piles à recharger', 'Same board, rechargeable cells'),
		summary: t(
			'Même carte et même coffret, avec des AA NiMH. Deux blocs tournent : l’un travaille, l’autre se recharge à la maison.',
			'Same board and enclosure, with NiMH AA cells. Two packs take turns: one works while the other recharges at home.'
		),
		pros: [
			t('Aucune pile à jeter, et le bloc se remplace en une minute avec un connecteur', 'No cells to throw away, and a connector lets you swap the pack in a minute'),
			t('Supporte mieux le froid que des alcalines', 'Copes better with cold than alkaline cells')
		],
		cons: [
			t('Moins de réserve : la veille doit rester sous 86 µA pour tenir six mois', 'Less reserve: sleep current must stay below 86 µA to last six months'),
			t('Environ 19 € d’accus et de chargeur, soit près de quatre ans de piles alcalines', 'About €19 for cells and charger, or nearly four years of alkaline cells'),
			t('Seuil d’alerte à régler sur 4,2 V, sinon elle se déclenche trop tôt', 'Set the alert threshold to 4.2 V, otherwise it triggers too early')
		]
	},
	{
		id: 'A2',
		name: t('Ultrasons + solaire', 'Ultrasonic + solar'),
		badge: t('Variante sans contact avec l’eau', 'Non-contact option'),
		summary: t(
			'La batterie extérieure du kit AxON se recharge au soleil et fournit 5 V à la station. Pas d’accus à changer chaque année si le bilan d’hiver se confirme.',
			'The AxON kit’s outdoor battery charges in sunlight and powers the station at 5 V. If the winter energy budget holds up, there should be no need to replace cells every year.'
		),
		pros: [
			t(
				'Recharge et alimentation simultanées, même avec un émetteur qui dort entre les mesures',
				'Charges while supplying power, even when the transmitter sleeps between readings'
			),
			t(
				'Charge bloquée hors de 0 à 45 °C, sortie utilisable de −15 à 60 °C selon Voltaic',
				'Charging disabled outside 0–45 °C; output available from −15 to 60 °C according to Voltaic'
			)
		],
		cons: [
			t(
				'Kit à chiffrer livré en France. Prévoir un emplacement dégagé au sud.',
				'Get a quote for delivery to France. Find a clear, south-facing spot.'
			),
			t(
				'Le convertisseur consomme même au repos. Vérifier la réserve pendant le gel ou sous la neige.',
				'The converter draws power even when idle. Check the reserve in freezing weather and under snow.'
			)
		]
	},
	{
		id: 'C',
		name: t('Ultrasons + pack 18650', 'Ultrasonic + 18650 pack'),
		badge: t('Alternative sans panneau', 'Alternative without a panel'),
		summary: t(
			'LoRa P2P 868 MHz + A02YYUW IP67 + pack 18650 (pas de panneau ni chargeur MPPT).',
			'868 MHz LoRa P2P + IP67 A02YYUW + 18650 pack (no panel or MPPT charger).'
		),
		pros: [
			t('Pas de recharge sur place en hiver', 'No on-site charging in winter'),
			t(
				'Objectif : plus d’un an à une mesure toutes les 15 min, à vérifier sur le prototype',
				'Target: over a year at one reading every 15 min, subject to prototype testing'
			),
			t(
				'A02YYUW alimentable directement sur la broche commutée Vext (3,3 V) de la Heltec V3',
				'The Heltec V3 switched Vext pin (3.3 V) can power the A02YYUW directly'
			)
		],
		cons: [t('Remplacement ou recharge manuelle du pack, fréquence à confirmer', 'Manual pack replacement or charging; interval to be confirmed')]
	},
	{
		id: 'A1',
		name: t('Ultrasons premier prix + solaire', 'Low-cost ultrasonic + solar'),
		summary: t(
			'LoRa P2P 868 MHz + JSN-SR04T économique + boost 5 V + solaire + 18650.',
			'868 MHz LoRa P2P + low-cost JSN-SR04T + 5 V boost converter + solar + 18650.'
		),
		pros: [t('Capteur très bon marché (~3 €)', 'Very inexpensive sensor (about €3)')],
		cons: [
			t('Zone aveugle ~20–25 cm', 'Blind zone of about 20–25 cm'),
			t('Qualité variable selon les lots, nécessite 5 V (~30 mA)', 'Quality varies by batch; requires 5 V (about 30 mA)'),
			t('Pas de protection contre la charge à froid dans ce montage', 'No low-temperature charging cutoff in this design')
		]
	}
]);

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

export const BASSIN_BOM = bilingual<BassinBomItem[]>(t => [
	{
		id: 'nb-heltec',
		name: 'Heltec Wireless Stick Lite V3 (ESP32-S3 + SX1262, 863–928 MHz)',
		role: t('1× émetteur bassin + 1× récepteur maison (RCmall)', 'One pond transmitter and one home receiver (RCmall)'),
		url: 'https://fr.aliexpress.com/item/1005007201660898.html',
		unitPrice: 26.99,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2, R: 2 },
		status: 'verified',
		notes: t(
			'Bien choisir la bande 863–928 MHz (EU868), pas 433 MHz. Alternative Heltec IOT Store (~41,42 € les 2 port inclus) : vérifier variante SX1262.',
			'Choose the 863–928 MHz band (EU868), not 433 MHz. Alternative: Heltec IOT Store (about €41.42 for two delivered). Verify the SX1262 variant.'
		)
	},
	{
		id: 'nb-a02yyuw',
		name: t('DFRobot A02YYUW (ultrasons IP67 UART)', 'DFRobot A02YYUW (IP67 ultrasonic, UART)'),
		role: t(
			'Mesure sans contact 3–450 cm (zone aveugle 3 cm, −15 à +60 °C, 3,3–5 V)',
			'Non-contact measurement from 3 to 450 cm (3 cm blind zone, −15 to +60 °C, 3.3–5 V)'
		),
		url: 'https://fr.aliexpress.com/item/4000312560051.html',
		unitPrice: 25.99,
		qtyByScenario: { C: 1, A2: 1 },
		status: 'verified',
		notes: t(
			'Vérifier la sortie commutée Vext 3,3 V sur la révision reçue. Le GPIO de commande ne sert pas d’alimentation.',
			'Verify the switched 3.3 V Vext output on the revision you receive. The control GPIO is not a power supply.'
		)
	},
	{
		id: 'nb-probe-cable',
		name: t('Rallonge de sonde, 4 conducteurs, environ 2 m', 'Probe extension cable, 4 conductors, about 2 m'),
		role: t('Relie la sonde au coffret : l’A02YYUW est livrée avec 30 cm de câble.', 'Connects the probe to the enclosure. The A02YYUW ships with 30 cm of cable.'),
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1 },
		status: 'accessory',
		notes: t(
			'Câble pour extérieur et raccord étanche. Repère les quatre fils et contrôle la continuité avant de fermer.',
			'Use outdoor cable and a sealed splice. Label all four wires and check continuity before closing up.'
		)
	},
	{
		id: 'nb-jsn',
		name: t('JSN-SR04T (ultrasons étanche éco)', 'JSN-SR04T (budget waterproof ultrasonic sensor)'),
		role: t('Alternative économique (zone aveugle ~20–25 cm, 5 V)', 'Low-cost alternative (roughly 20–25 cm blind zone, 5 V)'),
		url: 'https://fr.aliexpress.com/item/1005006320348756.html',
		unitPrice: 2.99,
		qtyByScenario: { A1: 1 },
		status: 'verified',
		notes: t('Livraison gratuite dès 10 €.', 'Free shipping on orders of €10 or more.')
	},
	{
		id: 'nb-pressure',
		name: t('Sonde de niveau immergée QDY30A, 4–20 mA, plage 0–2 m, câble de 5 m', 'QDY30A submersible level probe, 4–20 mA, 0–2 m range, 5 m cable'),
		role: t('Mesure la pression de l’eau au-dessus d’elle. Inox, IP68, −20 à 60 °C.', 'Measures the pressure of the water above it. Stainless steel, IP68, −20 to 60 °C.'),
		url: 'https://fr.aliexpress.com/item/1005005848308192.html',
		unitPrice: 39.19,
		qtyByScenario: { B: 1, R: 1 },
		status: 'unverified',
		notes: t(
			'Choisir « 4-20mA output » et « 2m range 5m cable ». Prix relevé sur une autre variante de la même annonce, à confirmer au panier.',
			'Select “4-20mA output” and “2m range 5m cable”. Price taken from another variant in the same listing; confirm at checkout.'
		)
	},
	{
		id: 'nb-b-board',
		name: t('Carte NB-B et ses composants', 'NB-B board and components'),
		role: t('Fournit 24 V à la sonde pendant la mesure et lit son courant. Liste complète dans l’onglet PCB.', 'Supplies 24 V to the probe during a reading and measures its current. Full list in the PCB tab.'),
		unitPrice: null,
		qtyByScenario: { B: 1, R: 1 },
		status: 'accessory',
		notes: t('Pièces à ne pas confondre : relais TLP222A, convertisseur B0324S-1WR3 (pas B0524S) et régulateur HT7833 (pas HT7333).', 'Parts not to mix up: TLP222A photorelay, B0324S-1WR3 converter (not B0524S) and HT7833 regulator (not HT7333).')
	},
	{
		id: 'nb-aa',
		name: t('4 piles AA', '4 AA cells'),
		role: t('Alimentent la station pendant une saison.', 'Power the station for one season.'),
		unitPrice: null,
		qtyByScenario: { B: 1 },
		status: 'accessory',
		notes: t(
			'Alcalines, ou lithium 1,5 V si le coffret gèle souvent. Jamais plus de quatre en série : le régulateur supporte 8 V.',
			'Alkaline, or 1.5 V lithium if the enclosure often freezes. Never more than four in series: the regulator is rated for 8 V.'
		)
	},
	{
		id: 'nb-nimh',
		name: t('8 AA rechargeables IKEA LADDA 2 450 mAh et chargeur STENKOL', '8 IKEA LADDA 2,450 mAh rechargeable AA cells and STENKOL charger'),
		role: t('Deux jeux de quatre : un dans la station, un à recharger.', 'Two sets of four: one in the station, one to recharge.'),
		url: 'https://www.ikea.com/fr/fr/p/stenkol-ladda-chargeur-et-4-piles-s59419637/',
		unitPrice: 18.97,
		qtyByScenario: { R: 1 },
		status: 'verified',
		notes: t(
			'Lot chargeur et 4 accus à 11,98 €, plus un lot de 4 à 6,99 €. Garde chaque jeu ensemble et charge-le à la maison.',
			'Charger and 4 cells for €11.98, plus a pack of 4 for €6.99. Keep each set together and charge it at home.'
		)
	},
	{
		id: 'nb-holder',
		name: t('Coupleur 2 + 2 AA à fils et sangle', '2 + 2 AA holder with leads, and strap'),
		role: t('Met les quatre piles en série dans le coffret.', 'Connects the four cells in series inside the enclosure.'),
		unitPrice: null,
		qtyByScenario: { B: 1, R: 2 },
		status: 'accessory',
		notes: t(
			'Environ 57 × 31 × 27 mm. Avec des accus, prévois deux coupleurs et un connecteur détrompé (JST-XH) pour échanger le bloc entier.',
			'About 57 × 31 × 27 mm. With rechargeable cells, get two holders and a keyed connector (JST-XH) to swap the whole pack.'
		)
	},
	{
		id: 'nb-b-mount',
		name: t('Serre-câble inox, bouchon respirant M12 et traversée SMA à joint', 'Stainless cable grip, M12 vent plug and sealed SMA bulkhead'),
		role: t('Tient la sonde à la bonne hauteur et laisse le coffret respirer sans prendre l’eau.', 'Holds the probe at the right height and lets the enclosure breathe while keeping water out.'),
		unitPrice: null,
		qtyByScenario: { B: 1, R: 1 },
		status: 'accessory',
		notes: t('Ajouter un presse-étoupe PG9 et 100 g de dessiccant.', 'Add a PG9 gland and 100 g of desiccant.')
	},
	{
		id: 'nb-ads1115',
		name: t('Module ADC 16 bits ADS1115', 'ADS1115 16-bit ADC module'),
		role: t('Lit le courant de la sonde immergée sur la carte NB-B', 'Reads the submerged probe’s current on the NB-B board'),
		url: 'https://fr.aliexpress.com/item/1005006861698893.html',
		unitPrice: 2.13,
		qtyByScenario: { B: 1, R: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-mt3608',
		name: t('Convertisseur Boost MT3608', 'MT3608 boost converter'),
		role: t('Élévateur 3,7 V → 5 V pour sonde 5 V', 'Steps 3.7 V up to 5 V for the sensor'),
		url: 'https://fr.aliexpress.com/item/1005006361814667.html',
		unitPrice: 1.0,
		qtyByScenario: { A1: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-axon',
		name: t('Voltaic AxON 5 W · K-P105-V50 avec câble W265', 'Voltaic AxON 5 W · K-P105-V50 with W265 cable'),
		role: t(
			'Panneau P105, batterie V50 48 Wh sous le panneau, support BK102 et câble M8 vers fils libres.',
			'P105 panel, 48 Wh V50 battery under the panel, BK102 bracket and M8 cable with bare wire ends.'
		),
		url: 'https://voltaicsystems.com/5-watt-axon/',
		unitPrice: null,
		qtyByScenario: { A2: 1 },
		status: 'unverified',
		notes: t(
			'147 $ US au catalogue, hors port et taxes. Confirmer la livraison en France et le câble W265. Ne pas ajouter de chargeur ni de pack interne.',
			'US$147 list price, excluding shipping and taxes. Confirm delivery to France and inclusion of the W265 cable. Do not add a charger or internal pack.'
		)
	},
	{
		id: 'nb-solar-harness',
		name: t('Fixation et faisceau 5 V', 'Mounting hardware and 5 V harness'),
		role: t(
			'Tube Ø 42 mm d’environ 1,85 m, deux colliers pour le poteau de clôture, attaches UV et deuxième presse-étoupe. Avec la NB-A, ajouter deux jonctions isolées et un connecteur détrompé débrochable.',
			'Ø 42 mm tube, about 1.85 m long, two clamps for the fence post, UV-resistant ties and a second cable gland. For the NB-A, add two insulated splices and a detachable keyed connector.'
		),
		unitPrice: null,
		qtyByScenario: { A2: 1 },
		status: 'accessory',
		notes: t(
			'NB-A seulement, pour lire la tension : 10 kΩ en série et 100 nF vers la masse sur GPIO4. La NB-B a déjà ces pièces.',
			'NB-A only, to monitor voltage: 10 kΩ in series and 100 nF from GPIO4 to ground. The NB-B already has these parts.'
		)
	},
	{
		id: 'nb-solar',
		name: t('Panneau solaire 5 W 6 V', '5 W, 6 V solar panel'),
		role: t('Recharge batterie (PVGIS min. 4,0 kWh/m²/j en déc.)', 'Battery charging (PVGIS minimum 4.0 kWh/m²/day in December)'),
		url: 'https://fr.aliexpress.com/item/1005012370859022.html',
		unitPrice: 9.99,
		qtyByScenario: { A1: 1 },
		status: 'verified'
	},
	{
		id: 'nb-cn3791',
		name: t('Chargeur solaire MPPT CN3791 (6 V)', 'CN3791 MPPT solar charger (6 V)'),
		role: t('Régulation charge 1S Li-ion', 'Charge control for a 1S Li-ion pack'),
		url: 'https://fr.aliexpress.com/item/1005008744020414.html',
		unitPrice: 3.19,
		qtyByScenario: { A1: 1 },
		status: 'verified',
		notes: t('Attention : pas de coupure de charge < 0 °C intégrée.', 'Warning: no built-in charging cutoff below 0 °C.')
	},
	{
		id: 'nb-18650',
		name: t('Accus LiitoKala 18650 3400 mAh (lot)', 'LiitoKala 18650 cells, 3400 mAh (set)'),
		role: t('Stockage énergie des variantes solaires uniquement', 'Energy storage for solar variants only'),
		url: 'https://fr.aliexpress.com/item/1005010576713983.html',
		unitPrice: 13.99,
		qtyByScenario: { A1: 1 },
		status: 'verified',
		notes: t(
			'Vérifier protections et compatibilité du chargeur. Non retenu pour la station C : choisir un pack assemblé et protégé.',
			'Verify protection and charger compatibility. Not used for station C: choose an assembled, protected pack.'
		)
	},
	{
		id: 'nb-box-ip65',
		name: t('Coffret étanche IP65 150×110×70 + 10 presse-étoupes', 'IP65 enclosure, 150×110×70, with 10 cable glands'),
		role: t('Protection électronique au bord du bassin (entrepôt Pologne)', 'Protects the electronics at the pond (ships from Poland)'),
		url: 'https://fr.aliexpress.com/item/1005013725390382.html',
		unitPrice: 19.96,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1, R: 1 },
		status: 'verified'
	},
	{
		id: 'nb-antenna',
		name: t('Antenne SMA 868 MHz 3,5 dBi', '868 MHz SMA antenna, 3.5 dBi'),
		role: t('Antenne externe 868 MHz (émetteur + récepteur)', 'External 868 MHz antenna (transmitter and receiver)'),
		url: 'https://fr.aliexpress.com/item/1005006503951952.html',
		unitPrice: 2.99,
		shipping: 3.49,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2, R: 2 },
		status: 'verified'
	},
	{
		id: 'nb-pigtail',
		name: t('Pigtail u.FL (IPEX) vers SMA femelle', 'u.FL (IPEX) to female SMA pigtail'),
		role: t('Sortie antenne étanche à travers le coffret IP65', 'Sealed antenna feedthrough for the IP65 enclosure'),
		url: 'https://fr.aliexpress.com/item/1005009812335103.html',
		unitPrice: 2.46,
		qtyByScenario: { C: 2, A2: 2, A1: 2, B: 2, R: 2 },
		status: 'unverified'
	},
	{
		id: 'nb-box-rx',
		name: t('Petit coffret récepteur maison', 'Small enclosure for the home receiver'),
		role: t('Boîtier propre pour le récepteur ESPHome en intérieur', 'Houses the indoor ESPHome receiver'),
		url: 'https://fr.aliexpress.com/item/1005012340982424.html',
		unitPrice: 1.58,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1, R: 1 },
		status: 'unverified'
	},
	{
		id: 'nb-holder-jst',
		name: t('Pack protégé 1S · support et câble compatibles', 'Protected 1S pack · compatible holder and cable'),
		role: t('Vérifier la prise batterie sur la révision reçue de la Heltec V3', 'Check the battery socket on the Heltec V3 revision you receive'),
		unitPrice: null,
		qtyByScenario: { C: 1, A1: 1 },
		status: 'accessory',
		notes: t(
			'Confirmer le pas et la polarité au multimètre avant branchement. Pour deux cellules, utiliser un pack 1S2P assemblé et protégé, jamais 2S.',
			'Check the pitch and verify polarity with a meter before connecting. For two cells, use an assembled, protected 1S2P pack, never 2S.'
		)
	},
	{
		id: 'nb-psu-rx',
		name: t('Chargeur USB-C 5 V dédié (récepteur maison) + sachet dessiccant', 'Dedicated 5 V USB-C charger (home receiver) and desiccant bag'),
		role: t(
			'Alimentation indépendante du Pi 4 Home Assistant et protection contre la condensation dans le coffret IP65',
			'Power independent of the Home Assistant Pi 4 and condensation control in the IP65 enclosure'
		),
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1, B: 1, R: 1 },
		status: 'accessory',
		notes: t(
			'Tester plusieurs positions accessibles avant de choisir la fixation. Un seul mât de 5 m ne dégage pas le relief.',
			'Try several accessible positions before choosing a mount. A single 5 m mast will not clear the terrain.'
		)
	},
	{
		id: 'nb-bracket',
		name: t('Potence, traversée SMA à joint et fixations', 'Support arm, sealed SMA bulkhead and mounting hardware'),
		role: t(
			'Tube carré de 20 mm, environ 1,20 m, qui passe dans une maille du grillage. Fixations inox pour le poteau cornière de 40 mm.',
			'20 mm square tube, about 1.20 m long, passing through one opening in the mesh. Stainless fasteners for the 40 mm angle-iron post.'
		),
		unitPrice: null,
		qtyByScenario: { C: 1, A2: 1, A1: 1 },
		status: 'accessory'
	}
]);

export function computeBassinScenarioTotal(scenario: BassinScenarioId): number {
	return BASSIN_BOM.fr.reduce((acc, item) => {
		const qty = item.qtyByScenario[scenario] ?? 0;
		if (qty === 0 || item.unitPrice === null) return acc;
		return acc + item.unitPrice * qty + (item.shipping ?? 0);
	}, 0);
}

export const BASSIN_OPEN_QUESTIONS = bilingual(t => [
	{
		id: 'nb-q1',
		title: t('Géométrie du bassin', 'Pond geometry'),
		detail: t(
			'D’après les photos : béton, parois droites, 5,94 × 3,75 m à l’intérieur, environ 1,50 m de fond et 90 cm utiles sous le trop-plein. Mesure la profondeur exacte sous la sonde. Repère : 1 cm d’eau ≈ 220 L.',
			'From the photos: concrete, straight walls, 5.94 × 3.75 m inside, about 1.50 m deep with 90 cm usable below the overflow. Measure the exact depth under the probe. Rule of thumb: 1 cm of water ≈ 220 L.'
		)
	},
	{
		id: 'nb-q2',
		title: t('Hivernage', 'Winter'),
		detail: t(
			'Le bassin est vidangé l’hiver, vanne ouverte, pour que la glace n’abîme pas le béton. Note la date de vidange, l’eau qui reste au fond et la date de remise en eau.',
			'The pond is drained in winter, valve open, so ice cannot damage the concrete. Record the date it was drained, the water left at the bottom and the date it was refilled.'
		)
	},
	{
		id: 'nb-q3',
		title: t('Support de fixation', 'Mount'),
		detail: t(
			'Sonde immergée : poteau du mur côté vannes. Ultrasons : poteau du milieu, côté talus, avec une potence. Vérifie que le poteau choisi ne bouge pas et que la sonde passe dans la maille de 55 mm.',
			'Submerged probe: the post on the valve-side wall. Ultrasonic: the middle post on the bank side, with an arm. Check that the chosen post is rigid and that the probe fits through the 55 mm mesh.'
		)
	},
	{
		id: 'nb-q4',
		title: t('Ombrage réel au bassin', 'Actual shade at the pond'),
		detail: t(
			'Le LiDAR de 2021 donne environ 94 % du soleil direct de décembre à 2 m au-dessus du mur, avec de l’ombre avant 10 h. Confirme-le sur place après avoir taillé le jeune chêne. Note aussi la neige et la température du pack.',
			'The 2021 LiDAR data gives about 94% of direct December sunlight at 2 m above the wall, with shade before 10 am. Confirm on site after pruning the young oak. Record snow cover and pack temperature too.'
		)
	},
	{
		id: 'nb-q-solar',
		title: t('Essais de recharge et de reprise', 'Charging and recovery tests'),
		detail: t(
			'Note les Wh livrés sur 24 h et la tension à l’aube pendant une semaine. Vérifie que la station passe la nuit sans interruption, reprend après coupure et récupère sa charge au soleil. À refaire en hiver.',
			'Record energy delivered over 24 h and voltage at dawn for a week. Check that the station runs through the night, restarts after a power cut and recharges in sunlight. Repeat in winter.'
		)
	},
	{
		id: 'nb-q5',
		title: t('Fréquence & précision', 'Frequency and accuracy'),
		detail: t(
			'Cadence souhaitée (5 / 15 / 30 min) et tolérance en cm (A02YYUW ≈ ±1 cm).',
			'Desired interval (5, 15 or 30 min) and tolerance in cm (A02YYUW roughly ±1 cm).'
		)
	},
	{
		id: 'nb-q6',
		title: t('Emplacement du récepteur maison', 'Home receiver location'),
		detail: t(
			'Pièce ou combles orientés ENE (cap 73°) avec prise 5 V et réception Wi-Fi locale vers Home Assistant.',
			'Choose a room or attic facing ENE (bearing 73°) with a 5 V outlet and local Wi-Fi coverage for Home Assistant.'
		)
	},
	{
		id: 'nb-q7',
		title: t('Seuils d’alerte Home Assistant', 'Home Assistant alert thresholds'),
		detail: t(
			'Définir niveau critique bas (sécurité pompe/arrosage), niveau haut et alerte batterie basse.',
			'Set a critical low level for pump and irrigation protection, a high level and a low-battery alert.'
		)
	}
]);

export const BASSIN_TUTORIAL = bilingual<AssemblyStep[]>(t => [
	{
		id: 'nb-step-1',
		number: 1,
		phase: t('Étude de terrain', 'Site survey'),
		label: t('Relever les dimensions', 'Record dimensions'),
		title: t('Mesurer le bassin sur site', 'Measure the pond on site'),
		duration: t('30 min sur place', '30 min on site'),
		summary: t(
			'Le capteur mesure la distance jusqu’à la surface. Pour en déduire le niveau d’eau, commence par choisir un point de référence fixe.',
			'The sensor measures the distance to the surface. To calculate water level, start by choosing a fixed reference point.'
		),
		needs: [t(
			'Mètre ruban, carnet, téléphone pour les photos et repère fixe sur la margelle.',
			'Tape measure, notebook, phone for photos and a fixed mark on the coping.'
		), t('Accès sûr depuis la berge. Ne te penche pas au-dessus de l’eau.', 'Safe access from the bank. Do not lean out over the water.')],
		details: [
			t(
				'Pars des cotes estimées sur photos : 5,94 × 3,75 m, environ 1,50 m de fond, trop-plein à 61 cm sous le haut du mur. Contrôle-les au mètre. Prévois une visée verticale, sans paroi, branche ou tuyau dans le faisceau.',
				'Start from the dimensions estimated from photos: 5.94 × 3.75 m, about 1.50 m deep, with the overflow 61 cm below the top of the wall. Check them with a tape measure. Aim straight down, keeping walls, branches and pipes out of the beam.'
			),
			t(
				'Depuis la future face du capteur, relève la distance au fond et au niveau maximal. Si le fond est inaccessible, utilise une cote connue et la profondeur correspondante. Garde la même verticale pour les trois mesures. À l’emplacement proposé, attends environ 161 cm jusqu’au fond et 71 cm jusqu’au trop-plein.',
				'Measure from the future sensor face to the bottom and to the maximum water level. If you cannot reach the bottom, use a known reference level and the depth at that point. Take all three measurements along the same vertical line. At the proposed position, expect about 161 cm to the bottom and 71 cm to the overflow.'
			),
			t(
				'Pour l’A02YYUW, prévois une marge au-delà des 3 cm de zone aveugle et reste en deçà de 450 cm à vide. Vérifie plusieurs niveaux avec une règle graduée.',
				'Allow extra clearance beyond the A02YYUW’s 3 cm blind zone and stay below 450 cm when empty. Check several levels against a graduated ruler.'
			),
			t(
				'Côté maison, cherche un point haut vers l’est-nord-est avec prise et Wi-Fi. Observe l’ombre des arbres et relève les risques de gel. Reporte tes observations dans le carnet de terrain avant de commander.',
				'At the house, look for a high spot facing east-northeast with an outlet and Wi-Fi. Check tree shade and freezing risks. Record your observations in the field notebook before ordering.'
			)
		],
		check: [t(
			'Les distances de référence sont notées, la hauteur calculée concorde avec la règle et les deux emplacements radio sont accessibles.',
			'You have recorded the reference distances, the calculated level matches the ruler and you can reach both radio locations.'
		)],
		troubleshooting: [{ problem: t('Le calcul donne une hauteur négative.', 'The calculated level is negative.'), fix: t(
			'Reprends toutes les cotes depuis la face du capteur, dans la même unité. Vérifie que le fond de référence est plus loin que la surface.',
			'Measure again from the sensor face, using the same unit throughout. The reference bottom must be farther away than the surface.'
		) }]
	},
	{
		id: 'nb-step-2',
		number: 2,
		phase: t('Étude de terrain', 'Site survey'),
		label: t('Tester la liaison LoRa', 'Test the LoRa link'),
		title: t('Tester la liaison sur 209 mètres', 'Test the 209-metre link'),
		duration: '1 h',
		summary: t(
			'Une butte coupe la ligne de vue à mi-chemin. Seul un essai sur place permet de savoir si les messages arrivent malgré elle et les arbres.',
			'A ridge blocks the line of sight halfway along. Only a field test will show whether messages get past it and through the trees.'
		),
		needs: [t(
			'Deux Heltec Wireless Stick Lite V3 en bande EU868, deux antennes 868 MHz et deux alimentations USB.',
			'Two EU868 Heltec Wireless Stick Lite V3 boards, two 868 MHz antennas and two USB supplies.'
		), t(
			'Archive de l’onglet Firmware : maison.yaml sur le récepteur, profil radio sur l’émetteur.',
			'Archive from the Firmware tab: maison.yaml on the receiver and the radio profile on the transmitter.'
		)],
		details: [
			t(
				'Sur table, monte les antennes puis programme une carte en émission et l’autre en réception. Utilise les mêmes fréquence, bande passante (125 kHz), facteur d’étalement (SF9) et codage. Respecte la puissance rayonnée et le temps d’émission autorisés dans la sous-bande choisie.',
				'On the bench, attach the antennas, then program one board to transmit and the other to receive. Match the frequency, bandwidth (125 kHz), spreading factor (SF9) and coding rate. Observe the radiated power and airtime limits for your sub-band.'
			),
			t(
				'Vérifie que le compteur progresse à courte distance. Place ensuite le récepteur côté maison et emporte l’émetteur au bassin. Oriente les deux antennes à la verticale et commence à environ 2 m du sol.',
				'Check that the counter advances at close range. Then put the receiver in the house and take the transmitter to the pond. Keep both antennas vertical, starting about 2 m above ground.'
			),
			t(
				'Pour chaque emplacement, compare le nombre de messages envoyés et reçus. Note les numéros manquants, le RSSI (puissance reçue) et le SNR (rapport signal/bruit). Compare des séries de même longueur.',
				'At each location, compare the numbers of messages sent and received. Record missing sequence numbers, RSSI (received signal strength) and SNR (signal-to-noise ratio). Compare runs of equal length.'
			),
			t(
				'Si la réception est irrégulière, change un seul paramètre : emplacement, hauteur accessible, puis SF10 sur les deux appareils. Refais un essai après la pluie avant toute fixation définitive.',
				'If reception is patchy, change one thing at a time: position, then height within safe reach, then SF10 on both devices. Repeat after rain before mounting anything permanently.'
			)
		],
		check: [t(
			'Les résultats sont consignés pour chaque position. Aucun trou prolongé dans les relevés au rythme prévu.',
			'You have recorded results for each position, with no prolonged gaps at the intended reporting interval.'
		)],
		troubleshooting: [{ problem: t('Rien ne parvient à la maison.', 'Nothing arrives at the house.'), fix: t(
			'Rapproche les cartes. Si la liaison revient, teste une autre fenêtre et vérifie le profil de terrain. Sinon, compare les réglages et les connecteurs hors tension.',
			'Bring the boards closer together. If the link recovers, try another window and check the terrain profile. Otherwise, power down and compare settings and connections.'
		) }],
		warning: t(
			'Ne jamais alimenter un module LoRa sans son antenne 868 MHz vissée (risque de griller l’étage RF).',
			'Never power a LoRa board without its 868 MHz antenna screwed on. Doing so can damage the RF output stage.'
		)
	},
	{
		id: 'nb-step-3',
		number: 3,
		phase: t('Prototype sur table', 'Bench prototype'),
		label: t('Préparer l’émetteur', 'Prepare the transmitter'),
		title: t('Préparer le capteur côté bassin', 'Set up the pond sensor'),
		duration: '1–2 h',
		summary: t(
			'Teste la sonde A02YYUW avec le profil banc sur USB avant de raccorder l’alimentation solaire.',
			'Test the A02YYUW probe on USB with the `banc` profile before connecting solar power.'
		),
		details: [
			t(
				'Hors tension, repère Ve et GND en haut à gauche de la Heltec, USB en haut. TX de la sonde va sur GPIO18, neuvième contact de droite. Isole RX pour le mode filtré. Vérifie le dessin dans PCB avant de souder.',
				'With power off and USB at the top, locate Ve and GND at the upper left of the Heltec. Probe TX goes to GPIO18, the ninth contact on the right. Insulate RX for filtered mode. Check the drawing in the PCB tab before soldering.'
			),
			t(
				'Relie les masses, le TX du capteur à la réception UART de la carte et VCC à la sortie vérifiée. Branche l’antenne, puis alimente par USB, batterie déconnectée. Compare trois distances connues avec une cible plane.',
				'Join the grounds, connect sensor TX to the board’s UART RX and VCC to the verified output. Attach the antenna, then power the board over USB with the battery disconnected. Check three known distances against a flat target.'
			),
			t(
				'Le programme RadioLib sans Wi-Fi envoie la médiane de trois trames valides, le compteur et un CRC8. Après 2,5 s sans trois mesures, il signale une valeur absente.',
				'The RadioLib firmware runs without Wi-Fi and sends the median of three valid frames, the counter and a CRC8. If it gets fewer than three readings in 2.5 s, it reports a missing value.'
			),
			t(
				'Avant le deep sleep : couper `Vext`, passer le SX1262 en veille et mettre les GPIO UART en `INPUT` (haute impédance) pour éviter toute fuite par les diodes de protection du capteur.',
				'Before deep sleep, turn off `Vext`, put the SX1262 to sleep and set the UART GPIOs to `INPUT` (high impedance) to prevent leakage through the sensor’s protection diodes.'
			),
			t(
				'Mets à jour le récepteur avec le nouveau maison.yaml et pond.h. Flashe ensuite le profil `solaire` sur l’émetteur. Garde l’USB seul pour l’essai de consommation.',
				'Update the receiver with the new maison.yaml and pond.h. Then flash the `solaire` profile on the transmitter. Use USB power only for the consumption test.'
			)
		],
		check: [t(
			'La distance varie dans le bon sens avec la cible. Le compteur avance à chaque réveil et le capteur est hors tension entre deux mesures.',
			'The distance changes in the right direction as the target moves. The counter advances on each wake-up, and the sensor powers down between readings.'
		)],
		warning:
			t(
				'En solaire, laisse la prise batterie JP1 vide. Débranche entièrement le faisceau solaire avant toute connexion USB au PC.',
				'For solar operation, leave battery socket JP1 empty. Disconnect the entire solar harness before connecting USB to a computer.'
			)
	},
	{
		id: 'nb-step-4',
		number: 4,
		phase: t('Prototype sur table', 'Bench prototype'),
		label: t('Dimensionner le solaire', 'Size the solar system'),
		title: t('Mesurer la consommation sur 24 heures', 'Measure energy use over 24 hours'),
		duration: t('24 h de relevé', '24 h of readings'),
		summary: t(
			'La station solaire passe par le 5 V, pas par la prise batterie. Mesure son énergie réelle à 5 V, réveils compris.',
			'The solar station uses the 5 V input, not the battery socket. Measure actual energy use at 5 V, including wake-ups.'
		),
		details: [
			t(
				'Antenne et sonde branchées, intercale un compteur USB en Wh assez sensible aux faibles courants entre un chargeur secteur et la Heltec. Remets le compteur à zéro. N’utilise pas un ordinateur qui se met en veille.',
				'With the antenna and probe connected, insert a USB watt-hour meter sensitive to low currents between a wall charger and the Heltec. Zero the meter. Do not use a computer that might go to sleep.'
			),
			t(
				'Après 24 h, reporte les Wh dans Autonomie et vérifie les réveils dans Home Assistant. Le compteur USB donne une première approximation : confirme ensuite en série sur la sortie 5 V du kit.',
				'After 24 h, enter the Wh reading in the Runtime tab and check wake-ups in Home Assistant. The USB meter gives an initial estimate. Confirm it later with the meter in series on the kit’s 5 V output.'
			),
			t(
				'Teste une semaine, puis à nouveau en hiver. Compare la tension chaque matin à la même heure et surveille les interruptions. Si la charge ne remonte pas, cherche une zone moins ombragée avant de changer de panneau.',
				'Test for a week and again in winter. Compare voltage at the same time every morning and watch for interruptions. If the battery does not recover, try a less shaded spot before changing panels.'
			)
		],
		check: [t(
			'La dépense sur 24 h est notée. La simulation couvre les périodes sans recharge envisagées, à confirmer au bassin.',
			'You have recorded 24-hour consumption. The simulation covers the expected periods without charging, subject to confirmation at the pond.'
		)]
	},
	{
		id: 'nb-step-5',
		number: 5,
		phase: t('Maison et installation', 'Home setup and installation'),
		label: t('Configurer le récepteur', 'Configure the receiver'),
		title: t('Relayer les messages vers la maison', 'Relay readings to the house'),
		duration: '30 min',
		summary: t('Déployer la passerelle LoRa → Wi-Fi vers Home Assistant.', 'Set up the LoRa-to-Wi-Fi gateway for Home Assistant.'),
		details: [
			t(
				'Reprends le récepteur maison.yaml programmé à l’étape 2. Renseigne dans Firmware les distances et seuils réels, télécharge le YAML personnalisé et conserve pond.h et tes secrets locaux.',
				'Use the receiver you programmed with maison.yaml in step 2. In Firmware, enter the actual distances and thresholds and download the customised YAML. Keep pond.h and your local secrets.'
			),
			t(
				'Valide le fichier avec `esphome config maison.yaml` puis lance `esphome run maison.yaml` via le réseau. Le récepteur vérifie la trame, le CRC8 et le compteur puis publie la distance, la tension et les diagnostics radio.',
				'Validate with `esphome config maison.yaml`, then run `esphome run maison.yaml` over the network. The receiver checks the frame, CRC8 and counter before publishing distance, voltage and radio diagnostics.'
			),
			t(
				'Vérifie la session, le compteur et les millimètres dans les journaux. Le profil radio sans sonde ne doit pas générer de hauteur.',
				'Check the session, counter and millimetre values in the logs. The radio profile without a probe must not produce a water level.'
			),
			t(
				'Place ensuite le récepteur à l’emplacement retenu. Utilise un chargeur USB 5 V dédié, pas un port du Raspberry Pi.',
				'Move the receiver to the chosen location. Use a dedicated 5 V USB charger, not a Raspberry Pi port.'
			)
		],
		check: [t(
			'La carte rejoint le Wi-Fi et les données décodées correspondent aux mesures de l’émetteur. Un message invalide ne remplace pas la dernière valeur.',
			'The board joins Wi-Fi and the decoded data matches the transmitter readings. An invalid message does not overwrite the last reading.'
		)]
	},
	{
		id: 'nb-step-6',
		number: 6,
		phase: t('Maison et installation', 'Home setup and installation'),
		label: 'Home Assistant',
		title: t('Vérifier le niveau dans Home Assistant', 'Check water level in Home Assistant'),
		duration: '20 min',
		summary: t('Adopter le récepteur et créer les capteurs calculés & alertes.', 'Add the receiver and set up calculated sensors and alerts.'),
		details: [
			t(
				'Dans Home Assistant, ouvre **Paramètres → Appareils et services → ESPHome**. Ajoute le récepteur et vérifie les entités distance, tension et compteur.',
				'In Home Assistant, open **Settings → Devices & services → ESPHome**. Add the receiver and check the distance, voltage and counter entities.'
			),
			t(
				'Les profils de terrain et le YAML étalonné donnent la hauteur en cm : distance au fond en cm − distance mesurée en mm ÷ 10. Une mesure absente ou trop ancienne doit apparaître inconnue, jamais zéro.',
				'The field profiles and calibrated YAML give the level in cm: distance to the bottom in cm − measured distance in mm ÷ 10. Missing or stale readings must show as unknown, never zero.'
			),
			t(
				'Teste les seuils bas et haut, puis le silence radio (3 h par défaut). Ne programme une alerte batterie qu’avec une mesure de tension validée : elle est absente du profil solaire de base.',
				'Test the low and high thresholds, then radio silence (3 hours by default). Only set a battery alert if you have verified the voltage reading. The basic solar profile does not report it.'
			),
			t(
				'À Montréal, prépare et teste le coffret selon la rubrique PCB : traversée SMA à joint, deux presse-étoupes vers le bas, essai d’étanchéité à vide, platine et câblage. Ajoute le dessiccant et ferme le couvercle avant le transport.',
				'In Montréal, prepare and test the enclosure as described in the PCB tab: sealed SMA bulkhead, two downward-facing glands, leak test with the enclosure empty, mounting plate and wiring. Add desiccant and close the lid before transport.'
			)
		],
		check: [t(
			'La mesure concorde avec le relevé manuel. Les alertes de niveau et de perte de liaison se déclenchent puis se réarment.',
			'The reading matches the manual measurement. Water level and lost-link alerts trigger and then reset.'
		)]
	},
	{
		id: 'nb-step-7',
		number: 7,
		phase: t('Maison et installation', 'Home setup and installation'),
		label: t('Poser le panneau', 'Mount the panel'),
		title: t('Installer la station solaire', 'Install the solar station'),
		duration: t('Pose et suivi sur 7 jours', 'Installation and 7 days of monitoring'),
		summary: t(
			'Le panneau et sa batterie se montent sur un tube au-dessus du grillage, à portée du câble de 1,5 m. Le coffret et la potence se fixent au même poteau, au milieu du mur côté talus.',
			'Mount the panel and battery on a tube above the fence, within reach of the 1.5 m cable. The enclosure and arm attach to the same post, in the middle of the bank-side wall.'
		),
		details: [
			t(
				'En France, fixe la station déjà fermée au poteau, presse-étoupes vers le bas, avec une plaque pare-soleil. Visse la sonde sous la potence, dans l’axe, puis passe l’ensemble dans une maille. Face parallèle à l’eau, à 95 cm de la paroi. Vérifie le dégagement au niveau le plus bas.',
				'In France, mount the closed station on the post with the glands pointing down and a sun shield. Screw the probe under the arm, in line with it, then pass both through one opening in the mesh. Keep its face parallel to the water and 95 cm from the wall. Check clearance at the lowest water level.'
			),
			t(
				'Monte le support BK102 au-dessus du grillage, plein sud, à 40° de l’horizontale. Taille le jeune chêne contre le poteau. Évite les ombres de l’antenne et du mât. Laisse la batterie derrière le panneau et l’antenne LoRa à distance du métal.',
				'Mount the BK102 bracket above the fence, facing due south at 40° from horizontal. Prune the young oak against the post. Avoid shadows from the antenna and mast. Leave the battery behind the panel and keep the LoRa antenna away from metal.'
			),
			t(
				'Fixe les câbles sans traction avec une boucle anti-goutte. Antenne en place, branche la fiche M8 du W265 sur la sortie 5 V de l’AxON puis allume la V50. Aucune soudure ni ouverture du coffret sur place.',
				'Secure the cables without tension and leave a drip loop. With the antenna fitted, plug the W265 M8 connector into the AxON 5 V output, then switch on the V50. No soldering or opening the enclosure on site.'
			),
			t(
				'Vérifie la réception coffret fermé, une nuit complète et le retour du soleil. Surveille la reprise après coupure et note les résultats dans le carnet. Recommence au premier épisode de gel.',
				'Check reception with the lid closed, through a full night and when sunlight returns. Watch for recovery after a power cut and record results in the notebook. Repeat at the first frost.'
			)
		],
		check: [t(
			'La tension est stable sous émission, les relevés passent la nuit et le pack se recharge le jour, dans sa plage de température.',
			'Voltage stays stable during transmission, readings continue overnight and the pack recharges by day within its temperature limits.'
		)],
		warning: t(
			'Pas de panneau nu sur la Heltec. La batterie AxON bloque la charge hors de 0 à 45 °C. Sous −15 °C, la sortie peut se couper.',
			'Never connect a bare panel to the Heltec. The AxON battery prevents charging outside 0–45 °C. Output may shut off below −15 °C.'
		)
	}
]);

// Radio and receiver steps are the same for both probes, progress included.
export const BASSIN_TUTORIAL_B = bilingual<AssemblyStep[]>((t, language) => {
	const [, radio, , , receiver] = BASSIN_TUTORIAL[language];
	return [
		{
			id: 'nb-b-step-1',
			number: 1,
			phase: t('Étude de terrain', 'Site survey'),
			label: t('Relever les hauteurs', 'Record heights'),
			title: t('Mesurer le bassin vide', 'Measure the empty pond'),
			duration: t('30 min sur place', '30 min on site'),
			summary: t(
				'La sonde mesure l’eau au-dessus d’elle. Deux hauteurs suffisent, depuis le fond : la membrane et le trop-plein.',
				'The probe measures the water above it. You only need two heights from the bottom: the diaphragm and the overflow.'
			),
			needs: [
				t('Mètre ruban, feutre et téléphone pour les photos.', 'Tape measure, marker and phone for photos.'),
				t('Bassin vidangé pour l’hiver. Mesure depuis le bord, ne descends pas seul.', 'Pond drained for winter. Measure from the edge and never climb in alone.')
			],
			details: [
				t(
					'Place-toi au poteau du mur côté vannes, entre la prise d’eau et le trop-plein. Attends environ 95 cm du fond au bas du trop-plein.',
					'Stand at the post on the valve-side wall, between the intake and the overflow. Expect about 95 cm from the bottom to the lower edge of the overflow.'
				),
				t(
					'Mesure l’eau qui reste, vanne ouverte : environ 11 cm sur les photos de décembre. La membrane doit rester au moins 10 cm plus haut pour ne jamais être prise dans la glace.',
					'With the valve open, measure the remaining water: about 11 cm in the December photos. Keep the diaphragm at least 10 cm higher so ice can never trap it.'
				),
				t(
					'Marque la hauteur de la membrane à 26 cm du fond. Plus bas, tu mesurerais un peu plus d’eau, mais avec un risque de gel.',
					'Mark the diaphragm height 26 cm above the bottom. Any lower and you would measure slightly more water, but risk frost damage.'
				),
				t(
					'Vérifie que le poteau ne bouge pas : il portera le coffret. Côté maison, cherche un point haut vers l’est-nord-est avec prise et Wi-Fi.',
					'Check that the post is rigid: it will carry the enclosure. At the house, look for a high spot facing east-northeast with an outlet and Wi-Fi.'
				)
			],
			check: [t(
				'Les deux hauteurs sont notées au centimètre. Vanne ouverte, la membrane reste hors de l’eau.',
				'Both heights are recorded to the centimetre. With the valve open, the diaphragm stays out of the water.'
			)],
			troubleshooting: [{
				problem: t('Il reste plus de 15 cm d’eau, vanne ouverte.', 'More than 15 cm of water remains with the valve open.'),
				fix: t('Nettoie l’entrée de la vidange et mesure à nouveau. Sinon, remonte la membrane d’autant.', 'Clean the drain inlet and measure again. Otherwise, raise the diaphragm by the same amount.')
			}]
		},
		radio,
		{
			id: 'nb-b-step-3',
			number: 3,
			phase: t('Prototype sur table', 'Bench prototype'),
			label: t('Préparer la carte NB-B', 'Prepare the NB-B board'),
			title: t('Alimenter la sonde et lire son courant', 'Power the probe and read its current'),
			duration: '2–3 h',
			summary: t(
				'La carte NB-B donne 24 V à la sonde pendant deux secondes, puis lit un courant de 4 à 20 mA.',
				'The NB-B board gives the probe 24 V for two seconds, then reads a 4–20 mA current.'
			),
			details: [
				t(
					'Soude la carte dans l’ordre de l’onglet PCB, puis monte la Heltec et son antenne. Laisse J4 vide : l’USB alimente à la fois la carte et la sonde.',
					'Solder the board in the order shown in the PCB tab, then fit the Heltec and its antenna. Leave J4 empty: USB powers both the board and the probe.'
				),
				t(
					'Flashe le profil `pression-banc`, qui mesure toutes les minutes. Sans sonde, le journal affiche `uA=0` et Home Assistant « Câble coupé ».',
					'Flash the `pression-banc` profile, which takes a reading every minute. Without a probe, the log shows `uA=0` and Home Assistant shows “Cut cable”.'
				),
				t(
					'Pendant une mesure, contrôle environ 24 V entre +24V et RET, un peu plus à vide. Débranche l’USB avant de câbler.',
					'During a reading, check for about 24 V between +24V and RET, slightly more with no load. Unplug USB before wiring.'
				),
				t(
					'Branche la sonde : positif sur +24V, négatif sur RET, blindage sur BLD. Suis l’étiquette de la sonde reçue, pas les couleurs du dessin. Laisse le tube d’air ouvert et sans pli.',
					'Connect the probe: positive to +24V, negative to RET, shield to BLD. Follow the label on your probe, not the colours in the drawing. Leave the air tube open and free of kinks.'
				)
			],
			check: [t(
				'Dans l’air, environ 4 000 µA et « Eau sous la sonde ». Un fil débranché donne « Câble coupé ».',
				'In air, about 4,000 µA and “Water below probe”. Disconnecting a wire gives “Cut cable”.'
			)],
			troubleshooting: [{
				problem: t('Le courant dépasse 21 mA.', 'The current exceeds 21 mA.'),
				fix: t('Coupe l’alimentation. Cherche un court-circuit entre +24V et RET, puis vérifie le sens de D1 et D2.', 'Turn off the power. Look for a short between +24V and RET, then check the orientation of D1 and D2.')
			}],
			warning: t(
				'Laisse JP1 vide. Une seule source à la fois : retire les piles avant de brancher l’USB.',
				'Leave JP1 empty. Use one power source at a time: remove the batteries before connecting USB.'
			)
		},
		{
			id: 'nb-b-step-4',
			number: 4,
			phase: t('Prototype sur table', 'Bench prototype'),
			label: t('Vérifier dans l’eau', 'Check in water'),
			title: t('Contrôler la mesure et la consommation', 'Check the reading and power use'),
			duration: '1–2 h',
			summary: t(
				'Deux hauteurs d’eau connues valident toute la chaîne, de la membrane à Home Assistant.',
				'Two known water depths validate the whole chain, from the diaphragm to Home Assistant.'
			),
			needs: [
				t('Tube PVC fermé ou poubelle haute, mètre et eau claire.', 'Capped PVC pipe or tall bin, tape measure and clean water.'),
				t('Multimètre avec un calibre µA et quatre piles AA neuves.', 'Multimeter with a µA range and four new AA cells.')
			],
			details: [
				t(
					'Descends la sonde à la verticale et chasse les bulles. Avec 30 cm d’eau au-dessus de la membrane, attends 6,4 mA ; avec 60 cm, 8,8 mA.',
					'Lower the probe vertically and shake off any bubbles. With 30 cm of water above the diaphragm, expect 6.4 mA; with 60 cm, 8.8 mA.'
				),
				t(
					'Un écart constant vient du zéro. S’il grandit avec la profondeur, la plage est mauvaise : vérifie que la sonde est bien une 0–2 m.',
					'A constant offset comes from the zero point. If it grows with depth, the range is wrong: check that you have a 0–2 m probe.'
				),
				t(
					'Flashe le profil `pression`, retire l’USB et installe les piles, avec le multimètre en série sur un fil. Ponte-le avec un fil pendant le réveil, puis lis le courant de veille. Sous 160 µA, quatre alcalines tiennent une saison avec de la marge.',
					'Flash the `pression` profile, unplug USB and fit the batteries with the multimeter in series on one lead. Bridge the meter with a wire during wake-up, then read the sleep current. Below 160 µA, four alkaline cells last a season with some margin.'
				),
				t(
					'Coupe puis rétablis l’alimentation. La station doit reprendre seule, sans appuyer sur un bouton.',
					'Cut the power, then restore it. The station must restart by itself, without pressing a button.'
				)
			],
			check: [t(
				'Moins de 1 cm d’écart aux deux hauteurs. La station repart seule après une coupure.',
				'Less than 1 cm of error at both depths. The station restarts by itself after a power cut.'
			)]
		},
		receiver,
		{
			id: 'nb-b-step-6',
			number: 6,
			phase: t('Maison et installation', 'Home setup and installation'),
			label: t('Alertes et hivernage', 'Alerts and winter mode'),
			title: t('Régler les alertes et l’hivernage', 'Set up alerts and winter mode'),
			duration: '30 min',
			summary: t(
				'Home Assistant doit signaler les vraies pannes et se taire quand le bassin est vide exprès.',
				'Home Assistant should report real faults and stay quiet when the pond is empty on purpose.'
			),
			details: [
				t(
					'Dans Home Assistant, ouvre **Paramètres → Appareils et services → ESPHome**. Ajoute le récepteur et vérifie le courant, le diagnostic et le niveau.',
					'In Home Assistant, open **Settings → Devices & services → ESPHome**. Add the receiver and check the current, diagnostic and level.'
				),
				t(
					'Avec le plan `alerte.yaml`, crée une alerte pour chacun : silence radio, mesure à vérifier, dernier niveau bas, « Se remplit en hivernage » et « Piles à changer ».',
					'Using the `alerte.yaml` blueprint, create an alert for each: radio silence, check reading, last level low, “Filling during winter” and “Batteries low”.'
				),
				t(
					'Quand la vanne s’ouvre pour l’hiver, active **Hivernage**. L’alerte de niveau bas se tait et celle de remplissage s’arme à 40 cm. Désactive-le à la remise en eau.',
					'When the valve opens for winter, turn on **Winter mode**. The low-level alert goes quiet and the refill alert arms at 40 cm. Turn it off when you refill the pond.'
				),
				t(
					'Une fois par hiver, sonde au sec depuis quelques heures, appuie sur **Régler le zéro de la sonde**. Tout se fait à distance.',
					'Once each winter, after the probe has been dry for a few hours, press **Set probe zero**. You can do it all remotely.'
				),
				t(
					'Prépare le coffret selon l’onglet PCB : essai d’étanchéité à vide, bouchon respirant en bas, dessiccant près du tube d’air. Ferme-le avant le transport.',
					'Prepare the enclosure as described in the PCB tab: leak test while empty, vent plug at the bottom, desiccant near the air tube. Close it before transport.'
				)
			],
			check: [t(
				'Sonde débranchée : « Câble coupé » et une alerte. Émetteur éteint : silence radio au bout de trois heures.',
				'Probe disconnected: “Cut cable” and an alert. Transmitter off: radio silence after three hours.'
			)]
		},
		{
			id: 'nb-b-step-7',
			number: 7,
			phase: t('Maison et installation', 'Home setup and installation'),
			label: t('Poser la station', 'Install the station'),
			title: t('Suspendre la sonde et fixer le coffret', 'Hang the probe and mount the enclosure'),
			duration: t('Pose et suivi sur 7 jours', 'Installation and 7 days of monitoring'),
			summary: t(
				'Tout se fixe au même poteau, depuis l’extérieur de la clôture. Rien ne dépasse au-dessus de l’eau.',
				'Everything attaches to the same post, from outside the fence. Nothing sticks out over the water.'
			),
			details: [
				t(
					'Fixe le coffret en haut du poteau, entrées vers le bas, derrière un pare-soleil. L’antenne doit dépasser le grillage : le métal affaiblit la radio.',
					'Mount the enclosure near the top of the post, cable entries down, behind a sun shield. The antenna must clear the fence: metal weakens the radio signal.'
				),
				t(
					'Passe la sonde dans une maille et descends-la contre le mur jusqu’au repère. Tiens la gaine avec le serre-câble inox sans l’écraser : elle contient le tube d’air.',
					'Pass the probe through the mesh and lower it along the wall to your mark. Hold the cable with the stainless grip without crushing it: the air tube runs inside.'
				),
				t(
					'Protège la gaine à l’arête du mur avec un bout de tuyau fendu. Forme une boucle vers le bas avant le coffret pour que la pluie s’égoutte.',
					'Protect the cable at the edge of the wall with a piece of split hose. Leave a downward loop before the enclosure so rain drips off.'
				),
				t(
					'Installe les piles en dernier, attends un relevé dans Home Assistant, puis ferme le couvercle. À la remise en eau, compare le niveau au mètre.',
					'Fit the batteries last, wait for a reading in Home Assistant, then close the lid. When you refill the pond, compare the level with a tape measure.'
				),
				t(
					'Au printemps : piles et dessiccant neufs, remise en eau, **Hivernage** désactivé. À l’automne : piles neuves, vanne ouverte, **Hivernage** activé.',
					'In spring: new batteries and desiccant, refill the pond, turn **Winter mode** off. In autumn: new batteries, open the valve, turn **Winter mode** on.'
				)
			],
			check: [t(
				'Le niveau concorde au centimètre avec le mètre. Un relevé arrive toutes les 30 minutes.',
				'The level matches the tape measure to within a centimetre. A reading arrives every 30 minutes.'
			)],
			warning: t(
				'Vidange le bassin avant les fortes gelées : la glace peut détruire une sonde immergée.',
				'Drain the pond before hard frosts: ice can destroy a submerged probe.'
			)
		}
	];
});

type Patch = Partial<Omit<AssemblyStep, 'details'>> & { details?: Record<number, string> };

// Versions share their steps and progress: only the lines about power change.
const adapt = (steps: AssemblyStep[], patches: Record<string, Patch>) => steps.map(step => {
	const { details, ...rest } = patches[step.id] ?? {};
	return { ...step, ...rest, details: step.details.map((line, i) => details?.[i] ?? line) };
});

export const BASSIN_TUTORIAL_R = bilingual<AssemblyStep[]>((t, language) => adapt(BASSIN_TUTORIAL_B[language], {
	'nb-b-step-4': {
		needs: [
			t('Tube PVC fermé ou poubelle haute, mètre et eau claire.', 'Capped PVC pipe or tall bin, tape measure and clean water.'),
			t('Multimètre avec un calibre µA et quatre AA rechargeables pleines.', 'Multimeter with a µA range and four fully charged rechargeable AA cells.')
		],
		details: {
			2: t(
				'Flashe le profil `pression`, retire l’USB et installe les accus, avec le multimètre en série sur un fil. Ponte-le avec un fil pendant le réveil, puis lis le courant de veille. Sous 86 µA, un jeu tient une saison avec de la marge.',
				'Flash the `pression` profile, unplug USB and fit the cells with the multimeter in series on one lead. Bridge the meter with a wire during wake-up, then read the sleep current. Below 86 µA, one set lasts a season with some margin.'
			)
		}
	},
	'nb-b-step-6': {
		details: {
			1: t(
				'Avec le plan `alerte.yaml`, crée une alerte pour chacun : silence radio, mesure à vérifier, dernier niveau bas, « Se remplit en hivernage » et « Piles à changer ». Garde `piles_mv` à 4200, comme dans le fichier de l’onglet Firmware.',
				'Using the `alerte.yaml` blueprint, create an alert for each: radio silence, check reading, last level low, “Filling during winter” and “Batteries low”. Keep `piles_mv` at 4200, as in the file from the Firmware tab.'
			)
		}
	},
	'nb-b-step-7': {
		details: {
			4: t(
				'Au printemps et à l’automne, échange le bloc contre un jeu chargé, puis recharge l’autre à la maison. Printemps : dessiccant neuf, remise en eau, **Hivernage** désactivé. Automne : vanne ouverte, **Hivernage** activé.',
				'In spring and autumn, swap the pack for a charged set, then recharge the other one at home. Spring: new desiccant, refill the pond, turn **Winter mode** off. Autumn: open the valve, turn **Winter mode** on.'
			)
		}
	}
}));

export const BASSIN_TUTORIAL_C = bilingual<AssemblyStep[]>((t, language) => adapt(BASSIN_TUTORIAL[language], {
	'nb-step-3': {
		summary: t(
			'Teste la sonde A02YYUW avec le profil banc sur USB avant de brancher le pack.',
			'Test the A02YYUW probe on USB with the `banc` profile before connecting the pack.'
		),
		details: {
			4: t(
				'Mets à jour le récepteur avec le nouveau maison.yaml et pond.h. Flashe ensuite le profil `bassin`, prévu pour le pack, puis retire l’USB.',
				'Update the receiver with the new maison.yaml and pond.h. Then flash the `bassin` profile, made for the pack, and unplug USB.'
			)
		},
		warning: t(
			'Vérifie la polarité de JP1 au multimètre avant de brancher le pack. Débranche-le avant toute connexion USB.',
			'Check JP1 polarity with a multimeter before connecting the pack. Unplug it before connecting USB.'
		)
	},
	'nb-step-4': {
		label: t('Mesurer la veille', 'Measure sleep current'),
		title: t('Vérifier combien de temps le pack tiendra', 'Check how long the pack will last'),
		duration: '1 h',
		summary: t(
			'Le pack alimente la Heltec par la prise JP1. Sa durée dépend surtout du courant de veille.',
			'The pack powers the Heltec through socket JP1. Its runtime depends mostly on sleep current.'
		),
		details: {
			0: t(
				'USB débranché, place un multimètre en µA en série sur le fil positif du pack. Ponte-le avec un fil pendant le réveil, puis lis le courant de veille.',
				'With USB unplugged, connect a multimeter in µA in series on the positive lead of the pack. Bridge it with a wire during wake-up, then read the sleep current.'
			),
			1: t(
				'Reporte la veille et la cadence dans Autonomie. Avec 6 800 mAh, une mesure toutes les 15 min tient plus d’un an à 40 µA, mais environ six mois à 800 µA.',
				'Enter the sleep current and interval in the Runtime tab. With 6,800 mAh, one reading every 15 min lasts over a year at 40 µA, but about six months at 800 µA.'
			),
			2: t(
				'Recharge le pack à la maison avec un chargeur 1S adapté. Jamais sous 0 °C, jamais dans le coffret fermé.',
				'Recharge the pack at home with a suitable 1S charger. Never below 0 °C and never inside the closed enclosure.'
			)
		},
		check: [t(
			'La veille est notée et la durée calculée dépasse l’intervalle entre deux recharges.',
			'You have recorded the sleep current, and the calculated runtime exceeds the interval between charges.'
		)]
	},
	'nb-step-6': {
		details: {
			2: t(
				'Teste les seuils bas et haut, puis le silence radio (3 h par défaut). Le profil `bassin` envoie la tension du pack : ajoute une alerte sous 3,5 V.',
				'Test the low and high thresholds, then radio silence (3 hours by default). The `bassin` profile reports pack voltage: add an alert below 3.5 V.'
			)
		}
	},
	'nb-step-7': {
		label: t('Poser la station', 'Install the station'),
		title: t('Installer la station sur pack', 'Install the battery-powered station'),
		summary: t(
			'Le coffret et la potence se fixent au poteau du milieu, côté talus. Le pack reste dans le coffret, sans panneau ni mât.',
			'The enclosure and arm attach to the middle post on the bank side. The pack stays inside the enclosure, with no panel or mast.'
		),
		details: {
			1: t(
				'Sangle le pack sur la platine et garde l’antenne LoRa à distance du métal.',
				'Strap the pack to the mounting plate and keep the LoRa antenna away from metal.'
			),
			2: t(
				'Fixe les câbles sans traction avec une boucle anti-goutte. Antenne en place, branche le pack sur JP1 en dernier, puis ferme le couvercle.',
				'Secure the cables without tension and leave a drip loop. With the antenna fitted, connect the pack to JP1 last, then close the lid.'
			),
			3: t(
				'Vérifie la réception coffret fermé pendant une nuit complète. Relève la tension chaque semaine dans Home Assistant et recommence au premier épisode de gel.',
				'Check reception with the lid closed through a full night. Check the voltage weekly in Home Assistant and repeat at the first frost.'
			)
		},
		check: [t(
			'La tension reste stable pendant l’émission et baisse au rythme calculé.',
			'Voltage stays stable during transmission and falls at the calculated rate.'
		)],
		warning: t(
			'Pack 1S protégé uniquement. Ne le charge jamais sous 0 °C.',
			'Use a protected 1S pack only. Never charge it below 0 °C.'
		)
	}
}));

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

export const TOOLING_ITEMS = bilingual<ToolItem[]>(t => [
	{
		id: 'tool-iron60',
		name: t('Fer à souder 60 W 7-in-1 (110 V US)', '60 W 7-in-1 soldering iron (110 V US)'),
		category: 'iron60',
		aliName: t('Kit 7 in 1 blue US (fer, 5 pannes, support+éponge, tresse, pince)', '7 in 1 blue US kit (iron, 5 tips, stand and sponge, braid, cutters)'),
		aliUrl: 'https://www.aliexpress.com/item/1005013002614318.html',
		aliPrice: 12.18,
		amzName: t('Fer FEITA 60 W', 'FEITA 60 W iron'),
		amzUrl: 'https://www.amazon.ca/dp/B07BJ1YXRL',
		amzPrice: 14.49,
		notes: t(
			'Bien choisir la variante 7 in 1 blue US (110 V). Inclut déjà le support métallique + éponge et la tresse à dessouder.',
			'Choose the 7 in 1 blue US variant (110 V). Includes the metal stand, sponge and desoldering braid.'
		)
	},
	{
		id: 'tool-pinecil',
		name: t('Pinecil V2 + chargeur USB-C PD 65 W', 'Pinecil V2 + 65 W USB-C PD charger'),
		category: 'pinecil',
		aliName: t('Pinecil V2 + chargeur 65 W US', 'Pinecil V2 + 65 W US charger'),
		aliUrl: 'https://www.aliexpress.com/item/1005013526506905.html',
		aliPrice: 92.79,
		amzName: 'Pinecil (B096X6SG13) + UGREEN 65 W (B0GDCPBYHF)',
		amzUrl: 'https://www.amazon.ca/dp/B096X6SG13',
		amzPrice: 95.63,
		amzShipping: 5.18,
		notes: t(
			'Amazon : Pinecil 65,64 $ + 5,18 $ port + chargeur UGREEN 65 W 29,99 $ (B0GDCPBYHF).',
			'Amazon: Pinecil CA$65.64 + CA$5.18 shipping + UGREEN 65 W charger CA$29.99 (B0GDCPBYHF).'
		)
	},
	{
		id: 'tool-solder',
		name: t('Étain 63/37 0,8 mm (50 g, 2 % flux)', '0.8 mm 63/37 solder (50 g, 2% flux)'),
		category: 'essential',
		aliName: t('Étain 63/37 0,8 mm 50 g (CF-10)', '0.8 mm 63/37 solder, 50 g (CF-10)'),
		aliUrl: 'https://www.aliexpress.com/item/4000175878135.html',
		aliPrice: 6.35,
		amzName: t('Étain TOWOT', 'TOWOT solder'),
		amzUrl: 'https://www.amazon.ca/dp/B09KM1W7MW',
		amzPrice: 12.99
	},
	{
		id: 'tool-cutter',
		name: t('Pince coupante de précision', 'Precision flush cutters'),
		category: 'essential',
		aliName: t('Pince coupante PLATO 170 (1 PCS)', 'PLATO 170 flush cutters (1 PCS)'),
		aliUrl: 'https://www.aliexpress.com/item/1005004257411917.html',
		aliPrice: 4.91,
		amzName: t('Pince coupante BOENFU', 'BOENFU flush cutters'),
		amzUrl: 'https://www.amazon.ca/dp/B07FPBMQRZ',
		amzPrice: 10.99
	},
	{
		id: 'tool-multimeter',
		name: t('Multimètre numérique (V, Ω, continuité, µA/mA/10 A)', 'Digital multimeter (V, Ω, continuity, µA/mA/10 A)'),
		category: 'essential',
		aliName: t('ANENG XL830L (ANENG Official Store, 4,9★)', 'ANENG XL830L (ANENG Official Store, 4.9★)'),
		aliUrl: 'https://www.aliexpress.com/item/1005006904499965.html',
		aliPrice: 11.48,
		amzName: 'KAIWEETS KM100',
		amzUrl: 'https://www.amazon.ca/dp/B08CX9W7G3',
		amzPrice: 20.99,
		notes: t(
			'Indispensable pour tester continuité, tensions 3,3 V/5 V et courant deep sleep (µA/mA sur XL830L).',
			'Essential for checking continuity, 3.3 V/5 V rails and deep sleep current (µA/mA on the XL830L).'
		)
	},
	{
		id: 'tool-dupont',
		name: t('Câbles Dupont 120 pcs 20 cm (M-M + M-F + F-F)', '120 Dupont jumpers, 20 cm (M-M + M-F + F-F)'),
		category: 'essential',
		aliName: 'Combo 20cm 3kinds 120pin (M-M + M-F + F-F)',
		aliUrl: 'https://www.aliexpress.com/item/1005011922899824.html',
		aliPrice: 9.08,
		amzName: 'Dupont ELEGOO 20 cm (M-M / M-F / F-F)',
		amzUrl: 'https://www.amazon.ca/dp/B0H6F428L1',
		amzPrice: 6.99,
		notes: t('40× M-M + 40× M-F + 40× F-F pour prototyper sur breadboard.', '40× M-M + 40× M-F + 40× F-F for breadboard prototyping.')
	},
	{
		id: 'tool-breadboard',
		name: t('Breadboard 830 points', '830-point breadboard'),
		category: 'essential',
		aliName: t('Breadboard 830 points (1pc 830point)', '830-point breadboard (1pc 830point)'),
		aliUrl: 'https://www.aliexpress.com/item/1005007345339483.html',
		aliPrice: 6.53,
		amzName: t('Breadboard ELEGOO ×3', 'ELEGOO breadboards ×3'),
		amzUrl: 'https://www.amazon.ca/dp/B01EV6LJ7G',
		amzPrice: 12.99
	},
	{
		id: 'tool-shrink',
		name: t('Gaine thermorétractable 127 pcs', 'Heat-shrink tubing, 127 pieces'),
		category: 'option',
		aliName: t('Gaine thermorétractable 127 pcs (tailles mixtes)', 'Heat-shrink tubing, 127 pieces (assorted sizes)'),
		aliUrl: 'https://www.aliexpress.com/item/1005008146302901.html',
		aliPrice: 4.43,
		amzName: t('Gaine thermorétractable (option)', 'Heat-shrink tubing (optional)'),
		amzUrl: 'https://www.amazon.ca/s?k=gaine+thermoretractable',
		amzPrice: 8.15
	},
	{
		id: 'tool-wick',
		name: t('Tresse à dessouder supplémentaire', 'Extra desoldering braid'),
		category: 'option',
		aliName: t('Tresse 2.0mm 1.5m (déjà incluse dans le kit 7-in-1)', '2.0 mm × 1.5 m braid (included in the 7-in-1 kit)'),
		aliUrl: 'https://www.aliexpress.com/item/1005005398523384.html',
		aliPrice: 6.19,
		amzName: t('Tresse à dessouder (option)', 'Desoldering braid (optional)'),
		amzUrl: 'https://www.amazon.ca/s?k=tresse+a+dessouder',
		amzPrice: 5.99,
		notes: t(
			'Inutile avec le kit 60 W 7-in-1 (déjà fournie) ; utile avec le Pinecil.',
			'Already supplied with the 60 W 7-in-1 kit; useful with the Pinecil.'
		)
	},
	{
		id: 'tool-glasses',
		name: t('Lunettes de protection 3M', '3M safety glasses'),
		category: 'option',
		aliName: t('Lunettes 3M', '3M glasses'),
		aliUrl: 'https://www.aliexpress.com/item/32859402908.html',
		aliPrice: 8.42,
		amzName: t('Lunettes 3M (option)', '3M glasses (optional)'),
		amzUrl: 'https://www.amazon.ca/s?k=lunettes+protection+3M',
		amzPrice: 15.99
	},
	{
		id: 'tool-stand',
		name: t('Support de fer + nettoyeur laiton', 'Iron stand and brass tip cleaner'),
		category: 'option',
		aliName: t('Support Black + laiton (support simple déjà dans kit 7-in-1)', 'Black stand and brass wool (basic stand included in the 7-in-1 kit)'),
		aliUrl: 'https://www.aliexpress.com/item/1005006089045811.html',
		aliPrice: 8.45,
		amzName: t('Nettoyeur de panne en laiton (option)', 'Brass tip cleaner (optional)'),
		amzUrl: 'https://www.amazon.ca/s?k=nettoyeur+panne+laiton',
		amzPrice: 12.95,
		notes: t('Un support métallique + éponge est déjà inclus dans le kit 60 W 7-in-1.', 'A metal stand and sponge are included in the 60 W 7-in-1 kit.')
	}
]);
