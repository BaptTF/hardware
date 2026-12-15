import { bilingual, type Language } from '../i18n';

export type Rangee = 'haut' | 'bas';
type Label = Record<Language, string>;
const label = (fr: string, en: string): Label => ({ fr, en });

/** Broches de la WT32-ETH01 vue de dessous (côté inscriptions), prise Ethernet à droite, de gauche à droite. */
export const WT32: Record<Rangee, { nom: string; gpio?: number }[]> = {
	haut: [
		{ nom: 'EN' }, { nom: 'GND' }, { nom: '3V3' }, { nom: 'EN' }, { nom: 'CFG', gpio: 32 }, { nom: '485_EN', gpio: 33 }, { nom: 'RXD', gpio: 5 },
		{ nom: 'TXD', gpio: 17 }, { nom: 'GND' }, { nom: '3V3' }, { nom: 'GND' }, { nom: '5V' }, { nom: 'LINK' }
	],
	bas: [
		{ nom: 'TX0', gpio: 1 }, { nom: 'RX0', gpio: 3 }, { nom: 'IO0', gpio: 0 }, { nom: 'GND' }, { nom: 'IO39', gpio: 39 }, { nom: 'IO36', gpio: 36 }, { nom: 'IO15', gpio: 15 },
		{ nom: 'IO14', gpio: 14 }, { nom: 'IO12', gpio: 12 }, { nom: 'IO35', gpio: 35 }, { nom: 'IO4', gpio: 4 }, { nom: 'IO2', gpio: 2 }, { nom: 'GND' }
	]
};

/** Broches en entrée seulement sur l'ESP32 de la WT32-ETH01. */
export const ENTREE_SEULE = [35, 36, 39];

/** Broches du CC1101 (numéros imprimés sur le module ; 1 = pastille carrée, impairs côté bord). */
export const CC1101: { n: number; nom: string; role: Label }[] = [
	{ n: 1, nom: 'GND', role: label('Masse', 'Ground') },
	{ n: 2, nom: 'VCC', role: label('Alimentation 1,8 à 3,6 V', '1.8–3.6 V supply') },
	{ n: 3, nom: 'GDO0', role: label('Émission (TX)', 'Transmit (TX)') },
	{ n: 4, nom: 'CSN', role: label('Sélection SPI', 'SPI chip select') },
	{ n: 5, nom: 'SCK', role: label('Horloge SPI', 'SPI clock') },
	{ n: 6, nom: 'MOSI', role: label('Données vers la radio', 'Data to the radio') },
	{ n: 7, nom: 'MISO', role: label('Données vers l’ESP32', 'Data to the ESP32') },
	{ n: 8, nom: 'GDO2', role: label('Réception (RX)', 'Receive (RX)') }
];

// USB à gauche, de haut en bas. Une rotation horaire place le 5V à droite.
export const ADAPTATEUR = ['5V', '3V3', 'TXD', 'RXD', 'GND'] as const;
export const USB_EN_HAUT = [...ADAPTATEUR].reverse();
export type BrocheAdaptateur = (typeof ADAPTATEUR)[number];

export const COULEURS = {
	noir: '#1c1917',
	rouge: '#dc2626',
	jaune: '#eab308',
	orange: '#f97316',
	violet: '#9333ea',
	bleu: '#2563eb',
	vert: '#16a34a',
	gris: '#9ca3af',
	blanc: '#f5f5f4',
	marron: '#92400e'
} as const;
export type Couleur = keyof typeof COULEURS;
export const wireColors: Record<Couleur, string> = {
	noir: 'black', rouge: 'red', jaune: 'yellow', orange: 'orange', violet: 'violet',
	bleu: 'blue', vert: 'green', gris: 'grey', blanc: 'white', marron: 'brown'
};

export type Extremite = { cote: 'wt32'; rangee: Rangee; i: number } | { cote: 'cc1101'; n: number } | { cote: 'adaptateur'; broche: BrocheAdaptateur };

export function pinId(e: Extremite) {
	if (e.cote === 'wt32') return `wt32-${e.rangee}-${e.i + 1}`;
	if (e.cote === 'cc1101') return `cc1101-${e.n}`;
	return `ch340g-${e.broche}`;
}

export interface Fil {
	de: Extremite;
	a: Extremite;
	couleur: Couleur;
	note?: Label;
}

const wt = (rangee: Rangee, nom: string, aPartirDe = 0): Extremite => {
	const i = WT32[rangee].findIndex((b, j) => j >= aPartirDe && b.nom === nom);
	if (i < 0) throw new Error(`broche ${nom} absente de la rangée ${rangee}`);
	return { cote: 'wt32', rangee, i };
};
const cc = (n: number): Extremite => ({ cote: 'cc1101', n });
const ad = (broche: BrocheAdaptateur): Extremite => ({ cote: 'adaptateur', broche });

/** Flash : adaptateur USB-série sur le port série de l'ESP32, IO0 à la masse pour le mode téléchargement. */
export const FILS_FLASH: Fil[] = [
	{ de: ad('5V'), a: wt('haut', '5V'), couleur: 'blanc' },
	{ de: ad('GND'), a: wt('haut', 'GND', 9), couleur: 'noir' },
	{ de: ad('TXD'), a: wt('bas', 'RX0'), couleur: 'vert', note: label('Croisé : TXD de l’adaptateur sur RX0', 'Crossed: adapter TXD to RX0') },
	{ de: ad('RXD'), a: wt('bas', 'TX0'), couleur: 'bleu', note: label('Croisé : RXD de l’adaptateur sur TX0', 'Crossed: adapter RXD to TX0') },
	{ de: wt('bas', 'IO0'), a: wt('bas', 'GND'), couleur: 'marron', note: label('Pont pour le flash seulement, retiré ensuite', 'Jumper for flashing only. Remove it afterwards.') }
];

/** Radio : brochage proposé par le wiki ESPSomfy-RTS pour la WT32-ETH01. */
export const FILS_RADIO: Fil[] = [
	{ de: cc(1), a: wt('bas', 'GND', 4), couleur: 'noir' },
	{ de: cc(2), a: wt('haut', '3V3', 3), couleur: 'rouge', note: label('3,3 V seulement : le 5 V détruit le CC1101', '3.3 V only: 5 V will damage the CC1101') },
	{ de: cc(3), a: wt('bas', 'IO2'), couleur: 'jaune' },
	{ de: cc(4), a: wt('bas', 'IO12'), couleur: 'orange' },
	{ de: cc(5), a: wt('bas', 'IO14'), couleur: 'violet' },
	{ de: cc(6), a: wt('bas', 'IO15'), couleur: 'bleu' },
	{ de: cc(7), a: wt('bas', 'IO4'), couleur: 'vert' },
	{ de: cc(8), a: wt('bas', 'IO35'), couleur: 'gris' }
];

/** En service : la radio, plus l'alimentation 5 V par l'adaptateur branché sur un chargeur USB. */
export const FILS_SERVICE: Fil[] = [...FILS_RADIO, FILS_FLASH[0], FILS_FLASH[1]];

export const gpio = (e: Extremite) => (e.cote === 'wt32' ? WT32[e.rangee][e.i].gpio : undefined);

export function decrire(e: Extremite, language: Language = 'fr'): string {
	if (e.cote === 'adaptateur') return `${language === 'fr' ? 'Adaptateur' : 'Adapter'} ${e.broche}`;
	if (e.cote === 'cc1101') return `CC1101 ${language === 'fr' ? 'broche' : 'pin'} ${e.n} (${CC1101[e.n - 1].nom})`;
	const b = WT32[e.rangee][e.i];
	const row = e.rangee === 'haut' ? label('rangée du haut', 'top row') : label('rangée du bas', 'bottom row');
	return `WT32 ${b.nom}, ${row[language]} ${e.i + 1} (${e.rangee === 'haut' ? 'EN … LINK' : 'TX0 … GND'})`;
}

export const REGLAGES_ETHERNET: [string, string][] = [
	['Use Ethernet', 'coché'],
	['Board Type', 'WT32-ETH01 - Wireless Tag'],
	['PHY Type', 'LAN8720'],
	['PHY Address', '1'],
	['Clock Mode', 'GPIO0 IN'],
	['Power Pin', '16'],
	['MDC Pin', '23'],
	['MDIO Pin', '18']
];

/** Valeurs enregistrées sur le boîtier, après arrondi des curseurs de la radio. */
export const REGLAGES_RADIO: { champ: string; valeur: string; broche?: number }[] = [
	{ champ: 'Protocol', valeur: 'RTS' },
	{ champ: 'Bit Length', valeur: '56-BIT' },
	{ champ: 'SCLK', valeur: 'GPIO 14', broche: 5 },
	{ champ: 'CSN', valeur: 'GPIO 12', broche: 4 },
	{ champ: 'MOSI', valeur: 'GPIO 15', broche: 6 },
	{ champ: 'MISO', valeur: 'GPIO 4', broche: 7 },
	{ champ: 'TX', valeur: 'GPIO 2', broche: 3 },
	{ champ: 'RX', valeur: 'GPIO 35', broche: 8 },
	{ champ: 'Frequency', valeur: '433,42 MHz' },
	{ champ: 'RX Bandwidth', valeur: '96,25 kHz' },
	{ champ: 'Frequency Deviation', valeur: '10,77 kHz' },
	{ champ: 'TX Power', valeur: '10 dBm' }
];

export type Schema = 'flash' | 'radio' | 'service';

export const SCHEMAS = bilingual<Record<Schema, { titre: string; instruction: string; fils: Fil[] }>>(t => ({
	flash: {
		titre: t('Flash USB', 'USB flashing'),
		instruction: t('CH340G sur 3V3 pour les signaux. Radio débranchée, pont IO0–GND en place au démarrage.',
			'Set the CH340G to 3V3 for serial signals. Disconnect the radio and fit the IO0–GND jumper before startup.'),
		fils: FILS_FLASH
	},
	radio: {
		titre: t('Radio CC1101', 'CC1101 radio'),
		instruction: t('USB débranché. Repère la pastille carrée n° 1 et le 3V3 entre deux GND. Aucun fil de la radio ne doit aller au 5V.',
			'Unplug USB. Find square pad 1 and the 3V3 pin between two GND pins. Never connect the radio to 5V.'),
		fils: FILS_RADIO
	},
	service: {
		titre: t('En service', 'In service'),
		instruction: t('Huit fils pour la radio et deux pour l’alimentation. Sur le CH340G, seuls 5V et GND restent branchés. Aucun pont sur IO0.',
			'Eight wires for the radio and two for power. Only 5V and GND stay connected on the CH340G. No jumper on IO0.'),
		fils: FILS_SERVICE
	}
}));
