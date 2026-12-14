export const FIRMWARE = {
	version: 'v2.4.6',
	fichier: 'SomfyController.onboard.esp32.bin',
	releases: 'https://github.com/rstrouse/ESPSomfy-RTS/releases',
	wiki: 'https://github.com/rstrouse/ESPSomfy-RTS/wiki',
	flasheurWeb: 'https://web.esphome.io',
	integration: {
		version: 'v2.4.7',
		depot: 'https://github.com/rstrouse/ESPSomfy-RTS-HA',
		dossier: '/config/custom_components/espsomfy_rts'
	}
};

// Temps configurés en millisecondes, pas des mesures à réutiliser sur un autre moteur.
export const VOLETS = [
	{ nom: 'Volet salon 1', piece: 'Salon', entite: 'cover.volet_salon_1', montee: 24070, descente: 25470 },
	{ nom: 'Volet salon 2', piece: 'Salon', entite: 'cover.volet_salon_2', montee: 24070, descente: 25470 },
	{ nom: 'Volet de la chambre', piece: 'Chambre', entite: 'cover.volet_chambre', montee: 18130, descente: 16200 }
];

export const COMMANDE = [
	{ id: 'somfy-wt32', nom: 'DollaTek WT32-ETH01', prix: 1299, asin: 'B0BVQLYVTM',
		detail: 'Carte ESP32 avec prise RJ45, sans port USB. Connexion Wi-Fi dans ce montage.' },
	{ id: 'somfy-cc1101', nom: 'CC1101 433 MHz avec antenne SMA', prix: 899, asin: 'B0FPQ7PCGT',
		detail: 'Module Binghe, brochage E07-M1101D à 8 broches. Vérifie le schéma de ta variante.' },
	{ id: 'somfy-ch340', nom: 'Adaptateur USB-série CH340G', prix: 579, asin: 'B0B7RHPMT7',
		detail: 'Modèle avec cavalier S1 et sorties 3V3 et 5V séparées. Sert au flash puis à l’alimentation.' },
	{ id: 'somfy-dupont', nom: 'Fils Dupont ELEGOO · lot de 120', prix: 854, asin: 'B01JD5WCG2',
		detail: 'Prévois huit fils femelle-femelle pour la radio et deux pour le 5 V et la masse.' }
];

export const MATERIEL = [
	...COMMANDE,
	{ id: 'somfy-usb', nom: 'Chargeur USB 5 V · 1 A ou plus', detail: 'Pour l’alimentation permanente via le CH340G.' },
	{ id: 'somfy-pc', nom: 'Ordinateur et multimètre', detail: 'Pour le premier flash et la vérification des tensions.' },
	{ id: 'somfy-remotes', nom: 'Télécommandes Somfy RTS', detail: 'Il faut pouvoir commander chaque volet séparément et accéder à sa touche PROG.' },
	{ id: 'somfy-boite', nom: 'Boîte en plastique', detail: 'Pour la pose finale. Prévois le passage du câble et dégage l’antenne.' }
];

export const euros = (centimes: number) => (centimes / 100).toFixed(2).replace('.', ',') + ' €';
export const budget = euros(COMMANDE.reduce((sum, item) => sum + item.prix, 0));
