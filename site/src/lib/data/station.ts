import type { Assembly } from '$lib/montage';

type View = Assembly & { id: string; title: string; detail: string };
const inside = ['board', 'sockets', 'stick', 'plate', 'pack'];
const outside = ['base', 'radio', 'probe'];

export const station: View[] = [
	{
		id: 'ouvert', title: 'Coffret ouvert', groups: [...inside, ...outside],
		target: [25, 24, -19], angle: [49, 460, 175], width: 373,
		labels: [['Pack 1S2P', -46, 0, 35], ['Heltec', 33, 15, 36], ['A02YYUW', 114, -15, 34], ['868 MHz', 50, 108, 40]],
		detail: 'Le pack est sanglé à gauche. La platine porte la carte à droite et laisse passer les fils sous l’USB. La sonde est présentée à côté du coffret pour montrer ses deux transducteurs. En service, ils regardent l’eau.'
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
		id: 'eclate', title: 'Vue éclatée', groups: [...inside, ...outside, 'lid'],
		target: [25, 97, -19], angle: [143, 257, 420], width: 516,
		lift: { plate: 64, pack: 64, board: 64, sockets: 64, stick: 64, lid: 124 },
		labels: [['Couvercle', 0, 0, 200], ['Platine', -30, 0, 90], ['Fond', -20, -51, 13]],
		detail: 'Pour sortir la platine, débranche la batterie, le faisceau de la sonde et le coaxial. La platine et ses quatre plots sont imprimables. Le coffret et son joint sont des pièces du commerce.'
	},
	{
		id: 'ferme', title: 'Coffret fermé', groups: [...outside, 'lid'],
		target: [25, 37, -14], angle: [136, 385, 238], width: 382,
		labels: [['SMA', 50, 68, 42], ['Presse-étoupe', 6, -77, 24], ['Sonde', 114, -15, 34]],
		detail: 'Montage prévu à la verticale sur un support, antenne en haut et presse-étoupe en bas. Le joint de la traversée SMA, le serrage sur la gaine et la boucle anti-goutte sont à vérifier avant la mise en service.'
	},
	{
		id: 'maison', title: 'Récepteur maison', groups: ['house', 'receiver'],
		target: [4, 13, -40], angle: [75, 430, 194], width: 275,
		labels: [['USB 5 V', -15, 60, 17], ['ESPHome', 0, 0, 19], ['LoRa', 13, 96, 17]],
		detail: 'Une seconde Heltec sans PCB, sur USB 5 V dédié. Oriente son antenne verticalement côté est-nord-est et garde une bonne couverture Wi-Fi. Le petit boîtier intérieur est illustratif.'
	},
	{
		id: 'pose', title: 'Au bord de l’eau', groups: ['site'],
		target: [-13, 56, 0], angle: [178, 228, 391], width: 365,
		labels: [['Station', -130, 0, 132], ['Sonde', -32, 0, 86], ['Écho', -32, 0, 26]],
		detail: 'Exemple de pose, pas un relevé du bassin. La potence éloigne le capteur de la margelle. Mesure depuis sa face, pas depuis le coffret. Vérifie qu’aucun obstacle ne renvoie un écho avant la surface, surtout à niveau bas.'
	}
];
