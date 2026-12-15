import { bilingual } from '../i18n';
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
export const VOLETS = bilingual(t => [
	{ nom: t('Volet salon 1', 'Living room 1'), piece: t('Salon', 'Living room'), entite: 'cover.volet_salon_1', montee: 24070, descente: 25470 },
	{ nom: t('Volet salon 2', 'Living room 2'), piece: t('Salon', 'Living room'), entite: 'cover.volet_salon_2', montee: 24070, descente: 25470 },
	{ nom: t('Volet de la chambre', 'Bedroom shutter'), piece: t('Chambre', 'Bedroom'), entite: 'cover.volet_chambre', montee: 18130, descente: 16200 }
]);

export const COMMANDE = bilingual(t => [
	{ id: 'somfy-wt32', nom: 'DollaTek WT32-ETH01', prix: 1299, asin: 'B0BVQLYVTM',
		detail: t(
			'Carte ESP32 avec prise RJ45, sans port USB. Connexion Wi-Fi dans ce montage.',
			'ESP32 board with RJ45 but no USB port. This build uses Wi-Fi.'
		) },
	{ id: 'somfy-cc1101', nom: t('CC1101 433 MHz avec antenne SMA', '433 MHz CC1101 with SMA antenna'), prix: 899, asin: 'B0FPQ7PCGT',
		detail: t(
			'Module Binghe, brochage E07-M1101D à 8 broches. Vérifie le schéma de ta variante.',
			'Binghe module with the 8-pin E07-M1101D pinout. Check the diagram for your variant.'
		) },
	{ id: 'somfy-ch340', nom: t('Adaptateur USB-série CH340G', 'CH340G USB-to-serial adapter'), prix: 579, asin: 'B0B7RHPMT7',
		detail: t(
			'Modèle avec cavalier S1 et sorties 3V3 et 5V séparées. Sert au flash puis à l’alimentation.',
			'Model with an S1 jumper and separate 3V3 and 5V outputs. Used first for flashing, then for power.'
		) },
	{ id: 'somfy-dupont', nom: t('Fils Dupont ELEGOO · lot de 120', 'ELEGOO Dupont jumpers · pack of 120'), prix: 854, asin: 'B01JD5WCG2',
		detail: t(
			'Prévois huit fils femelle-femelle pour la radio et deux pour le 5 V et la masse.',
			'Allow eight female-to-female jumpers for the radio and two for 5 V and ground.'
		) }
]);

export const MATERIEL = bilingual((t, language) => [
	...COMMANDE[language],
	{ id: 'somfy-usb', nom: t('Chargeur USB 5 V · 1 A ou plus', '5 V USB charger · 1 A or more'), detail: t('Pour l’alimentation permanente via le CH340G.', 'For continuous power through the CH340G.') },
	{ id: 'somfy-pc', nom: t('Ordinateur et multimètre', 'Computer and multimeter'), detail: t('Pour le premier flash et la vérification des tensions.', 'For the first flash and voltage checks.') },
	{ id: 'somfy-remotes', nom: t('Télécommandes Somfy RTS', 'Somfy RTS remotes'), detail: t(
		'Il faut pouvoir commander chaque volet séparément et accéder à sa touche PROG.',
		'You need to be able to control each shutter separately and access its PROG button.'
	) },
	{ id: 'somfy-boite', nom: t('Boîte en plastique', 'Plastic enclosure'), detail: t(
		'Pour la pose finale. Prévois le passage du câble et dégage l’antenne.',
		'For final installation. Allow space for the cable and keep the antenna clear.'
	) }
]);

export const total = COMMANDE.fr.reduce((sum, item) => sum + item.prix, 0) / 100;
export const budget = bilingual(t => t(`${total.toFixed(2).replace('.', ',')} €`, `€${total.toFixed(2)}`));
