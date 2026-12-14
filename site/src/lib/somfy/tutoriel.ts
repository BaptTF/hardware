import type { AssemblyStep } from '../data/projects';
import { FIRMWARE } from './installation';

export const FLASH = `esptool --port /dev/ttyUSB0 flash-id
esptool --port /dev/ttyUSB0 --baud 460800 write-flash --erase-all 0x0 ${FIRMWARE.fichier}`;

export const ETAPES: AssemblyStep[] = [
	{
		id: 'somfy-adaptateur', number: 1, phase: 'Sur l’établi', label: 'Adaptateur USB', duration: '≈ 5 min',
		title: 'Préparer l’adaptateur USB-série',
		summary: 'La WT32-ETH01 n’a pas de prise USB. Le CH340G sert d’abord à écrire le firmware, puis à alimenter la carte.',
		needs: ['CH340G à cavalier S1', 'WT32-ETH01 et fils Dupont', 'Multimètre réglé sur tension continue'],
		details: [
			'Vérifie que tes volets sont **Somfy RTS**, pas io-homecontrol. Teste chaque télécommande avant de commencer.',
			'USB débranché, repère le cavalier **S1** près de la puce du CH340G. Place-le sur `3V3` pour les signaux série de l’ESP32.',
			'Retire tout cavalier sur les cinq broches de sortie. Lis les inscriptions de ton modèle : `5V`, `3V3`, `TXD`, `RXD`, `GND`.',
			'Branche uniquement l’adaptateur. Pointe noire sur GND, vérifie le 5 V puis le niveau de TXD au repos (environ 3,3 V). Débranche l’USB avant de poser les fils.'
		],
		check: ['Sur le modèle utilisé, le 5 V USB reste disponible avec S1 sur 3V3. Si TXD est à 5 V, ne le relie pas à l’ESP32.'],
		warning: 'La WT32 reçoit le 5 V sur `5V`. Ne l’alimente jamais en même temps par `3V3`.'
	},
	{
		id: 'somfy-flash', number: 2, phase: 'Sur l’établi', label: 'Premier flash', duration: '≈ 10 min',
		title: 'Flasher ESPSomfy-RTS sans la radio',
		summary: `Installe la version ${FIRMWARE.version} sur une carte neuve. Choisis le navigateur ou le terminal, pas les deux.`,
		warning: 'Le premier flash efface la mémoire de la carte. Ne le refais pas sur le boîtier en service : sauvegarde sa configuration et utilise la mise à jour réseau.',
		details: [
			'Débranche l’USB et laisse le CC1101 de côté : `IO2` doit rester libre. Carte vue de dessous, prise RJ45 à droite, suis les cinq fils du schéma.',
			'Croise les données : TXD vers RX0 et RXD vers TX0. Pose le pont **IO0–GND avant** de brancher l’ordinateur. Le pont sélectionne le mode téléchargement au démarrage.',
			`Dans la publication ${FIRMWARE.version}, décompresse \`${FIRMWARE.fichier}.zip\`. Branche le CH340G au PC.`,
			'**Dans Chrome ou Edge** : ouvre le flasheur ESPHome → Connect → port du CH340 → Install. Choisis le fichier `.bin` extrait, puis Install. N’utilise pas « Prepare for first use ».',
			'**Alternative en terminal** : depuis le dossier du fichier, remplace `/dev/ttyUSB0` par le port apparu au branchement. Sur NixOS, ouvre `nix shell nixpkgs#esptool`. Lance la première ligne seule, puis la seconde après identification de la carte et vérification de la sauvegarde.',
			'Une fois l’écriture vérifiée, débranche l’USB. **Enlève le pont IO0–GND et les fils TXD et RXD.** Garde les deux fils d’alimentation.'
		],
		command: FLASH, commandAfter: 5, filename: 'Terminal · premier flash uniquement',
		check: ['Carte utilisée : ESP32-D0WD-V3, 4 Mo. Le terminal affiche `Hash of data verified` ou le flasheur confirme la fin de l’installation.'],
		troubleshooting: [
			{ problem: 'Aucune connexion au port série', fix: 'Vérifie les droits sur le port, ferme les autres moniteurs série et rebranche avec le pont en place. Vérifie RX0/TX0, pas RXD/TXD de la rangée du haut.' }
		]
	},
	{
		id: 'somfy-radio', number: 3, phase: 'Sur l’établi', label: 'Les huit fils', duration: '≈ 10 min',
		title: 'Câbler la radio CC1101',
		summary: 'Ce schéma correspond au module Binghe, brochage E07-M1101D. Identifie la broche 1 avant de compter les autres.',
		warning: 'Débranche l’USB. VCC du CC1101 va sur **3V3 uniquement**. Le 5 V peut détruire la radio.',
		details: [
			'Visse l’antenne sur la prise SMA avant la mise sous tension. Place le CC1101 côté composants, antenne à gauche. La pastille carrée marque la broche 1. Les numéros impairs sont côté bord.',
			'Retourne la WT32 côté inscriptions avec la prise Ethernet à droite. Raccorde GND puis VCC. Le `3V3` utilisé se trouve **entre deux GND**, près de la prise RJ45.',
			'Ajoute les six signaux un par un. Sélectionne chaque liaison pour vérifier ses deux extrémités. Oriente-toi avec les noms des broches plutôt qu’avec la couleur des câbles.',
			'Contrôle que IO0, TX0 et RX0 sont libres. Maintiens les fils courts, sans traction sur les connecteurs, puis compare au schéma en service.'
		],
		check: ['Huit broches câblées sur le CC1101. L’adaptateur n’est relié à la WT32 que par 5V et GND.']
	},
	{
		id: 'somfy-reseau', number: 4, phase: 'Configuration', label: 'Réseau Wi-Fi', duration: '≈ 10 min',
		title: 'Démarrer le boîtier en Wi-Fi',
		summary: 'C’est la configuration utilisée dans l’appartement. Le port Ethernet peut rester vide.',
		details: [
			'Branche l’adaptateur sur un chargeur USB 5 V. Au premier démarrage, rejoins le réseau temporaire `ESPSomfyRTS` avec ton téléphone et ouvre `http://192.168.4.1`.',
			'Engrenage → System : Host Name `volets`, Time Zone `Europe/Paris`, puis Save. Relis le fuseau après enregistrement.',
			'Network : laisse **Use Ethernet décoché**. Choisis Scan, sélectionne ton Wi-Fi, saisis le mot de passe sur le boîtier et valide avec Save Adapter.',
			'Reviens sur ton Wi-Fi habituel. Repère l’adresse attribuée à `volets` dans la box, ouvre-la dans le navigateur puis réserve cette adresse dans la box.',
			'Active la protection dans Security. Conserve les identifiants hors du projet et renseigne-les également dans Home Assistant. Ne publie pas cette interface sur Internet.'
		],
		check: ['L’interface s’ouvre sur le réseau habituel après une coupure et le fuseau est correct.'],
		troubleshooting: [
			{ problem: 'volets.local ne répond pas', fix: 'Utilise l’adresse indiquée dans les baux DHCP de la box. Le nom local n’était pas résolu sur le portable de l’installation.' }
		]
	},
	{
		id: 'somfy-reglage', number: 5, phase: 'Configuration', label: 'Réglages RTS', duration: '≈ 5 min',
		title: 'Activer et tester la radio',
		summary: 'Les valeurs ci-dessous sont celles du boîtier installé. Les numéros GPIO doivent correspondre aux six fils de signal.',
		details: [
			'Engrenage → Radio : reporte les valeurs. Pour les cibles 96,96 et 11,43 kHz, les curseurs de cette version ont donné 96,25 et 10,77 kHz.',
			'Coche **Enable Radio**, puis Save Radio. Vérifie que le bandeau « Radio not Initialized » disparaît.',
			'Dans Logs, actionne ta télécommande à environ un mètre du boîtier. Vérifie les bits et le RSSI. Pour une trame `56-S`, conserve 56-BIT ; pour `80-S`, adapte à 80-BIT.'
		],
		check: ['La radio est initialisée. Chaque appui sur ta télécommande produit une ligne dans le journal.'],
		troubleshooting: [
			{ problem: 'Radio not Initialized', fix: 'Hors tension, vérifie 3V3 entre les deux GND, les broches paires et impaires et les quatre fils SPI. Après correction, remets sous tension et refais Save Radio.' }
		]
	},
	{
		id: 'somfy-volets', number: 6, phase: 'Configuration', label: 'Appairage', duration: '≈ 10 min / volet',
		title: 'Appairer chaque volet et sa télécommande',
		summary: 'Le boîtier devient une télécommande supplémentaire. La liaison de la télécommande d’origine permet de suivre ses commandes.',
		warning: 'Travaille sur un seul volet à la fois, trajet dégagé et en vue. Arrête l’appui sur PROG dès le premier va-et-vient. Ne répète pas la procédure sur un volet déjà lié.',
		details: [
			'Somfy → Shades → Add Shade. Choisis RTS, la longueur de trame validée et le type Shutter. Donne un nom de 20 caractères maximum. Garde la nouvelle adresse proposée pour la télécommande virtuelle.',
			'Chronomètre une montée et une descente complètes. Saisis **Up Time** et **Down Time** en millisecondes (12 s = 12 000 ms). Règle Repeats sur `2`, puis Add Shade.',
			'Dans Pair Shade, maintiens PROG au dos de la télécommande déjà associée au moteur pendant environ 2 à 3 secondes. Au premier va-et-vient, relâche puis clique une fois sur Prog dans ESPSomfy-RTS. Le volet confirme par un nouveau mouvement bref.',
			'Choisis Link Remote et appuie sur Monter avec la télécommande physique. Si un canal commande les deux volets du salon, lie-le aux deux entrées.',
			'Teste montée, arrêt et descente avec chaque commande, puis passe au volet suivant. Vérifie les positions intermédiaires après une course complète.'
		],
		check: ['Le bon volet réagit depuis le boîtier et depuis sa télécommande d’origine. La position reste une estimation basée sur le temps de course.'],
		troubleshooting: [
			{ problem: 'Link Remote ne reconnaît pas la télécommande', fix: 'Rapproche-la à un mètre du boîtier et vérifie d’abord la réception dans Logs.' },
			{ problem: 'Deux va-et-vient lors de la confirmation', fix: 'La commande peut avoir été dissociée. Vérifie le fonctionnement du volet avant toute nouvelle tentative.' }
		]
	},
	{
		id: 'somfy-pose', number: 7, phase: 'Dans l’appartement', label: 'Pose et portée', duration: '≈ 10 min',
		title: 'Choisir la place du boîtier',
		summary: 'La place prévue est au salon, entre les deux rubans LED. Le volet de la chambre est le plus éloigné.',
		details: [
			'Fais un essai avant fixation. Place les cartes sur des supports isolants dans une boîte plastique. Garde l’antenne verticale, dégagée du métal.',
			'Maintiens le câble USB sans pincer les fils Dupont. Branche le chargeur. Vérifie la connexion au Wi-Fi et teste le volet de la chambre depuis cet emplacement.',
			'Teste les deux volets du salon puis les télécommandes depuis leurs pièces. Si seule la connexion Wi-Fi est instable, envisage un câble Ethernet. Il ne changera pas la portée RTS.'
		],
		check: ['Les trois volets répondent depuis la position finale, y compris à l’arrêt. Le boîtier revient sur le réseau après remise sous tension.']
	},
	{
		id: 'somfy-ha', number: 8, phase: 'Dans l’appartement', label: 'Home Assistant', duration: '≈ 15 min',
		title: 'Relier Home Assistant et Alexa',
		summary: 'L’installation utilise ESPSomfy-RTS-HA sans HACS. Le pont Matter Hub expose les volets à Alexa.',
		details: [
			`Récupère l’intégration ${FIRMWARE.integration.version}. Copie le dossier \`espsomfy_rts\` dans \`/config/custom_components/\`. Le fichier manifest.json doit se trouver directement dans \`${FIRMWARE.integration.dossier}\`.`,
			'Redémarre Home Assistant. Dans Paramètres → Appareils et services, configure l’entrée ESPSomfy RTS détectée sous le nom `volets`. Renseigne les identifiants si la protection est activée.',
			'Attribue les noms, les zones Salon et Chambre et les identifiants des entités. Crée un groupe de volets `cover.volets` avec les trois membres.',
			'Teste chaque entité séparément avant de tester le groupe. Ajoute l’étiquette **Alexa** utilisée par le filtre de Matter Hub. Vérifie ensuite les noms dans Alexa.',
			'Essaie « Alexa, ferme le volet salon 1 », puis « Alexa, ouvre le volet salon 2 ». Exporte une sauvegarde de la configuration du boîtier et garde-la hors du dépôt.'
		],
		check: ['Les trois entités répondent indépendamment, le groupe les commande ensemble et les télécommandes restent utilisables.'],
		troubleshooting: [
			{ problem: 'Un volet ajouté après coup est absent', fix: 'Recharge l’entrée ESPSomfy RTS dans Appareils et services. Ne relance pas l’appairage moteur.' }
		]
	}
];
