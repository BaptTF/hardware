import type { Assembly } from '$lib/montage';
import { version } from '$app/environment';

type View = Assembly & { id: string; title: string; detail: string; ivory?: string[] };
const plate = ['plate', 'plateBolts'];
const kit = ['board', 'sockets', 'stick', 'bolts', ...plate];
const ports = ['base', 'radio', 'sensorPort', 'solarPort'];
const localPorts = ['ivory', 'radioIvory', 'sensorPortIvory', 'solarPortIvory'];
const harness = ['m8', 'probe'];
const wired = [...kit, ...harness, 'coax', 'feed'];

export const stationImage = (id: string) => `/bassin/${id}.webp?v=${version}`;

export const station: View[] = [
	{
		id: 'alimentation', title: 'Coffret ouvert', groups: [...ports, ...wired], ivory: [...localPorts, ...wired],
		target: [32, 29, -9], angle: [19, 460, 86], width: 400,
		labels: [['M8 · 5 V', -83, -101, 37], ['W265', -43, 4, 28], ['Heltec', 31, 8, 36], ['A02YYUW', 141, -34, 36], ['868 MHz', 50, 105, 36]],
		detail: 'À gauche, les fils rouge et noir du W265 rejoignent le dessous de la NB-A. Isole le blanc et le jaune séparément. À droite, la Heltec lit la sonde. La batterie V50 reste au dos du panneau : ni pack sur JP1, ni USB avec le 5 V externe.'
	},
	{
		id: 'eclate', title: 'Vue éclatée', groups: [...ports, ...kit, 'baseLid'], ivory: [...localPorts, ...kit, 'ivoryLid'],
		target: [0, 127, -7], angle: [213, 222, 505], width: 462,
		lift: { plate: 70, plateBolts: 70, board: 111, sockets: 111, bolts: 111, stick: 152, baseLid: 185, ivoryLid: 185 },
		labels: [['Couvercle', 0, 0, 251], ['Heltec', 31, 7, 184], ['NB-A', 13, -7, 130], ['PETG', -29, -10, 80], ['Fond', -17, -50, 26]],
		detail: 'De bas en haut : fond du coffret, platine PETG, circuit NB-A sur ses quatre plots, Heltec sur les barrettes, puis couvercle à joint. Les faisceaux sont masqués pour montrer l’ordre des pièces.'
	},
	{
		id: 'ferme', title: 'Coffret fermé', groups: [...ports, 'baseLid', ...harness], ivory: [...localPorts, 'ivoryLid', ...harness],
		target: [36, 34, -4], angle: [99, 385, 207], width: 414,
		labels: [['SMA', 50, 65, 36], ['M8', -89, -101, 37], ['Sonde', 141, -34, 37]],
		detail: 'C’est l’ensemble à préparer à Montréal. Les deux câbles sortent par le bas, chacun dans son presse-étoupe. En France, fixe le coffret fermé, la sonde et le kit AxON, branche la fiche M8 puis allume la V50.'
	},
	{
		id: 'platine', title: 'Platine PETG', groups: ['base', ...plate], ivory: ['ivory', ...plate],
		target: [0, 22, 0], angle: [23, 460, 94], width: 276,
		labels: [['Jonctions', -39, 0, 12], ['Plots NB-A', 22, 5, 17], ['Fixation', 54, -39, 11]],
		detail: 'La pièce de 128 × 90 mm se fixe sur les plots internes, sans traverser le fond. Présente un gabarit avant impression. Les quatre plots de droite portent la NB-A ; réserve la gauche aux jonctions du W265.'
	},
	{
		id: 'antenne', title: 'Antenne LoRa', groups: ['radio', 'coax', 'stick'],
		target: [43, 32, -64], angle: [31, 450, 72], width: 263,
		labels: [['E2', 37.4, 23.88, 33], ['SMA', 50, 56, 36], ['868 MHz', 50, 110, 36]],
		detail: 'Paroi masquée. Le coaxial de 50 Ω se clipse sur E2 LoRa, pas sur le Wi-Fi. Maintiens-le sans pli ni traction. Visse l’antenne 868 MHz sur la traversée SMA femelle avant toute mise sous tension.'
	},
	{
		id: 'sonde', title: 'Sonde A02YYUW', groups: ['board', 'sockets', 'stick', 'probe'],
		target: [82, 22, 33], angle: [0, 460, 105], width: 248,
		labels: [['J3', 6, -22, 31], ['RX isolé', 9, -36, 20], ['A02YYUW', 141, -34, 36]],
		detail: 'USB en haut, lis le bornier J3 de la NB-A de gauche à droite : VCC, GND, vide, TX. Isole le fil RX de la sonde. Identifie les fils par la fiche DFRobot, pas par la couleur du rendu. Sur la potence, les deux disques regardent l’eau.'
	},
	{
		id: 'carte', title: 'Carte équipée', groups: ['board', 'sockets', 'stick'],
		target: [22, 24, -3], angle: [65, 400, 170], width: 132,
		labels: [['J3 · Sonde', 5, -28, 31], ['Heltec V3', 33, 2, 37], ['R1', 13, 7, 22], ['C1', 0, -3, 23]],
		detail: 'La Heltec s’emboîte sur deux supports. Les contacts à vis reçoivent trois fils de la sonde. Le troisième emplacement reste vide. Utilise la vue dessous pour repérer les soudures et vérifier le passage du connecteur batterie.'
	},
	{
		id: 'pcb', title: 'PCB nu', groups: ['board'], target: [22, 18, -3], angle: [0, 410, 0.1], width: 114,
		labels: [['J1 · Ve / GND', 18, 31, 19], ['J2 · GPIO18', 48, 9, 19], ['J3', 6, -24, 19]],
		detail: 'Circuit optionnel NB-A de 70 × 64 mm. Le contour, les pastilles et les perçages viennent de KiCad. L’encoche du haut dégage la fiche batterie, celle du bas l’antenne intégrée. Vérifie le gabarit papier avant commande.'
	},
	{
		id: 'solaire', title: 'Station solaire', groups: ['site', 'support', 'panel'],
		target: [-45, 88, 5], angle: [165, 237, 460], width: 403,
		labels: [['AxON', -191, -29, 150], ['Coffret', -131, -23, 111], ['Sonde', -32, 0, 83], ['Écho', -32, 0, 26]],
		detail: 'En France, oriente le panneau de 5 W au sud à 40°. Fais pivoter la vue pour voir la batterie de 48 Wh au dos. Le kit peut être déporté dans la limite du câble de 1,5 m, avec une boucle anti-goutte et sans masquer l’antenne.'
	},
	{
		id: 'maison', title: 'Récepteur maison', groups: ['house', 'receiver'],
		target: [4, 13, -40], angle: [75, 430, 194], width: 275,
		labels: [['USB 5 V', -15, 60, 17], ['ESPHome', 0, 0, 19], ['LoRa', 13, 96, 17]],
		detail: 'Une seconde Heltec sans NB-A, sur USB 5 V dédié. Oriente son antenne verticalement côté est-nord-est et garde une bonne couverture Wi-Fi. Ce boîtier intérieur peut être imprimé ; le dessin est une proposition, pas un fichier prêt à imprimer.'
	},
	{
		id: 'pose', title: 'Au bord de l’eau', groups: ['site'],
		target: [-13, 56, 0], angle: [178, 228, 391], width: 365,
		labels: [['Station', -130, 0, 132], ['Sonde', -32, 0, 86], ['Écho', -32, 0, 26]],
		detail: 'Exemple de pose, pas un relevé du bassin. La potence éloigne le capteur de la margelle. Mesure depuis sa face, pas depuis le coffret. Vérifie qu’aucun obstacle ne renvoie un écho avant la surface, surtout à niveau bas.'
	},
	{
		id: 'ouvert', title: 'Secours sur pack', groups: [...kit, 'backup', 'pack', 'radio', 'sensorPort', 'coax', 'probe'],
		target: [36, 24, -12], angle: [49, 460, 175], width: 401,
		labels: [['Pack 1S2P', -46, 0, 35], ['Heltec', 33, 15, 36], ['A02YYUW', 141, -34, 34], ['868 MHz', 50, 108, 40]],
		detail: 'C · Alternative sans solaire. Débranche tout le faisceau solaire et l’USB avant de brancher le pack 1S2P sur JP1. Ce n’est pas une seconde batterie à raccorder en parallèle.'
	}
];

export const stationAnchors = station.flatMap(({ id, ivory }) => ivory ? [id, `${id}-ivoire`] : [id]);
