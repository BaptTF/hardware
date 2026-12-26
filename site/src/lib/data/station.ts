import { bilingual } from '../i18n';
import type { Assembly } from '$lib/montage';

type View = Assembly & { id: string; title: string; detail: string; ivory?: string[]; version?: 'A' | 'B'; scan?: Partial<Assembly> };
const plate = ['plate', 'plateBolts'];
const kit = ['board', 'sockets', 'stick', 'bolts', ...plate];
const ports = ['base', 'radio', 'sensorPort', 'solarPort'];
const localPorts = ['ivory', 'radioIvory', 'sensorPortIvory', 'solarPortIvory'];
const harness = ['m8', 'probe'];
const wired = [...kit, ...harness, 'coax', 'feed'];
const submerged = ['boardB', 'socketsB', 'stick', 'bolts', ...plate, 'backup', 'radio', 'sensorPort', 'breather', 'coax', 'cells', 'loop'];
const place = ['land', 'pond', 'pipes', 'posts', 'fence', 'siteB'];

// Photos and 3D scan stand in for the modelled ground and concrete.
export const outdoors = (view: Assembly) => view.groups.includes('land');
export const scanned = (view: View): View => ({
	...view, ...view.scan, groups: ['scan', 'plants', ...view.groups.filter(name => !['land', 'pond'].includes(name))]
});

export const station = bilingual<View[]>(t => [
	{
		id: 'alimentation', version: 'A', title: t('Coffret ouvert', 'Open enclosure'), groups: [...ports, ...wired], ivory: [...localPorts, ...wired],
		target: [32, 29, -9], angle: [19, 460, 86], width: 400,
		labels: [['M8 · 5 V', -83, -101, 37], ['W265', -39, -25, 29], ['Heltec', 31, 8, 34], ['A02YYUW', 141, -34, 36], ['868 MHz', 50, 105, 36]],
		detail: t(
			'À gauche, les fils rouge et noir du W265 rejoignent le dessous de la NB-A. Isole le blanc et le jaune séparément. À droite, la Heltec lit la sonde. La batterie V50 reste au dos du panneau : ni pack sur JP1, ni USB avec le 5 V externe.',
			'On the left, the red and black W265 wires run to the underside of the NB-A. Insulate the white and yellow wires separately. On the right, the Heltec reads the probe. The V50 stays behind the panel. With external 5 V power, leave JP1 and USB disconnected.'
		)
	},
	{
		id: 'bassin', title: t('Le bassin', 'The pond'), groups: ['land', 'pond', 'pipes', 'posts', 'fence', 'oak'],
		target: [-2, 62, 9], angle: [378, 300, 252], width: 640,
		scan: { target: [-14, 50, -4], angle: [300, 290, 300], width: 770, fov: 30 },
		labels: [[t('Trop-plein', 'Overflow'), -142, -35, 71], [t('Arrivée', 'Inlet'), -137, 86, 71], [t('Prise d’eau', 'Intake'), -112, 60, 26], [t('Vannes', 'Valves'), -186, -25, 91], [t('Regard', 'Manhole'), -196, 139, 82], [t('Talus', 'Bank'), 40, 160, 118]],
		detail: t(
			'Bassin en béton de 5,94 × 3,75 m et environ 1,50 m de fond. Le scan 3D confirme à 3 cm près la longueur et la largeur relevées sur photos. Mesure au mètre la profondeur et le trop-plein avant d’étalonner. Entre le fond et le trop-plein, compte environ 90 cm d’eau, soit 20 m³.',
			'Concrete tank measuring 5.94 × 3.75 m and about 1.50 m deep. The 3D scan matches the length and width taken from photos to within 3 cm. Check the depth and overflow with a tape measure before calibrating. The overflow sits about 90 cm above the bottom, or 20 m³ of water.'
		)
	},
	{
		id: 'coffret-b', version: 'B', title: t('Coffret · sonde immergée', 'Enclosure · submerged probe'), groups: submerged,
		target: [30, 29, 4], angle: [19, 460, 86], width: 400,
		labels: [[t('4 piles AA', '4 AA cells'), -39, 0, 38], [t('J4 · Piles', 'J4 · Batteries'), -7, 16, 32], ['ADS1115', 9, 13, 24], [t('J3 · Sonde', 'J3 · Probe'), 4, -23, 32], [t('Bouchon respirant', 'Vent plug'), 37, -62, 24], [t('Sonde 0–2 m', '0–2 m probe'), 125, 5, 36], ['868 MHz', 50, 105, 36]],
		detail: t(
			'Quatre piles AA alimentent la carte NB-B. Elle donne 24 V à la sonde pendant deux secondes, lit le courant, puis coupe tout. Le tube d’air de la sonde finit dans le coffret, près du dessiccant. Le bouchon à membrane laisse passer l’air, pas la pluie.',
			'Four AA cells power the NB-B board. It gives the probe 24 V for two seconds, reads the current, then switches everything off. The probe’s air tube ends inside the enclosure, next to the desiccant. The membrane plug lets air through but keeps rain out.'
		)
	},
	{
		id: 'carte-b', version: 'B', title: t('Carte NB-B équipée', 'Populated NB-B board'), groups: ['boardB', 'socketsB', 'stick'],
		target: [22, 24, -3], angle: [65, 400, 170], width: 132,
		labels: [[t('J4 · Piles', 'J4 · Batteries'), -7, 16, 32], ['K1', 49, 21.6, 23], ['U1 · 24 V', 49, 7.5, 30], ['U3 · 3,3 V'.replace(',', t(',', '.')), 48.5, -4.4, 27], ['U2 · ADS1115', 9, 13.6, 24], [t('J3 · Sonde', 'J3 · Probe'), 4, -23, 32], ['R1', 7, -7, 22], ['D1', 6, -14.4, 22], ['Heltec V3', 33, 2, 34]],
		detail: t(
			'Repère les pièces avant de souder, des plus basses aux plus hautes. U3 fournit le 3,3 V de la Heltec. K1 coupe la sonde entre deux mesures, U1 fabrique son 24 V et U2 lit le courant de la sonde aux bornes de R1. Utilise la vue dessous pour contrôler les soudures.',
			'Locate the parts before soldering, lowest first. U3 supplies the Heltec with 3.3 V. K1 cuts the probe supply between readings, U1 generates its 24 V and U2 reads the probe current across R1. Use the bottom view to check the solder joints.'
		)
	},
	{
		id: 'immergee', version: 'B', title: t('Sonde dans l’eau', 'Probe in the water'), groups: [...place, 'summer', 'column'],
		target: [-134, 104, -28], angle: [330, 215, 190], width: 216,
		labels: [[t('Coffret', 'Enclosure'), -161, 33, 162], [t('Sonde', 'Probe'), -147.3, 31.1, 34], [t('69 cm d’eau', '69 cm of water'), -147.3, 20, 53], [t('Trop-plein', 'Overflow'), -142, -35, 71], [t('Arrivée', 'Inlet'), -137, 86, 71]],
		detail: t(
			'La sonde pend le long du mur côté vannes, à 26 cm du fond, loin de l’arrivée et de la prise d’eau. Bassin plein, elle mesure environ 69 cm d’eau au-dessus d’elle. Ni potence, ni écho : seul le câble passe le mur.',
			'The probe hangs along the wall on the valve side, 26 cm above the bottom, away from the inlet and intake. With the pond full, it measures about 69 cm of water above it. No arm and no echo: only the cable crosses the wall.'
		)
	},
	{
		id: 'hivernage', version: 'B', title: t('Bassin ouvert l’hiver', 'Pond drained for winter'), groups: place,
		target: [-140, 62, -26], angle: [330, 235, 150], width: 128,
		labels: [[t('Sonde au sec', 'Dry probe'), -147.3, 31.1, 38], [t('Prise d’eau', 'Intake'), -112, 60, 26]],
		detail: t(
			'Vanne ouverte, il reste environ 11 cm d’eau au fond. La sonde est 15 cm au-dessus : la glace ne peut pas l’enfermer. La station continue d’émettre et prévient si le bassin se remplit alors qu’il devrait rester vide.',
			'With the valve open, about 11 cm of water remains. The probe sits 15 cm above it, so ice cannot trap it. The station keeps transmitting and warns you if the pond fills when it should stay empty.'
		)
	},
	{
		id: 'station-b', version: 'B', title: t('Station côté vannes', 'Station by the valves'), groups: place,
		target: [-160, 130, -26], angle: [-360, 170, 240], width: 134,
		labels: [[t('Coffret', 'Enclosure'), -161, 33, 163], [t('Chambre de vannes', 'Valve chamber'), -186, -25, 91]],
		detail: t(
			'Le coffret tient seul sur le poteau, sans mât ni panneau. Les piles se changent depuis l’extérieur de la clôture. La gaine de la sonde est tenue par un serre-câble inox, sans écraser son tube d’air.',
			'The enclosure mounts directly on the post, with no mast or panel. You can change the batteries from outside the fence. A stainless grip holds the probe cable without crushing its air tube.'
		)
	},
	{
		id: 'pose', version: 'A', title: t('Au bord de l’eau', 'At the water’s edge'), groups: ['land', 'pond', 'pipes', 'posts', 'fence', 'site', 'echo'],
		target: [6, 78, -68], angle: [-270, 420, 258], width: 284,
		labels: [[t('Coffret', 'Enclosure'), -6, 105, 158], [t('Potence', 'Arm'), -5, 80, 108], [t('Sonde', 'Probe'), -5, 46, 104], [t('Faisceau 60°', '60° beam'), -5, 0, 28]],
		detail: t(
			'Proposition de pose sur le poteau de clôture du milieu, côté talus. La potence passe dans une maille et tient la sonde à 95 cm de la paroi, 10 cm au-dessus du mur. À vide, le faisceau nominal de 60° a un rayon de 93 cm : il frôle la paroi et reste loin des tuyaux.',
			'Proposed mount on the middle fence post, on the bank side. The arm passes through one opening in the mesh and holds the probe 95 cm from the wall, 10 cm above it. With the tank empty, the nominal 60° beam has a 93 cm radius. It just clears the wall and stays well away from the pipes.'
		)
	},
	{
		id: 'solaire', version: 'A', title: t('Station solaire', 'Solar station'), groups: ['land', 'pond', 'pipes', 'posts', 'fence', 'site', 'support', 'panel'],
		target: [-5, 145, -87], angle: [-340, 195, 300], width: 174,
		labels: [['AxON', -4, 98, 191], [t('Coffret', 'Enclosure'), -6, 105, 152], [t('Sonde', 'Probe'), -5, 46, 104], [t('Mât', 'Mast'), -1, 102, 168]],
		detail: t(
			'Un tube fixé au poteau porte le kit 5 W au-dessus du grillage, plein sud à 40°. D’après le LiDAR de 2021, environ 94 % du soleil direct de décembre arrive à cette hauteur. Le jeune chêne contre ce poteau, masqué ici, est à tailler. Le câble de 1,5 m suffit jusqu’au coffret.',
			'A tube clamped to the post holds the 5 W kit above the fence, facing due south at 40°. The 2021 LiDAR survey suggests that about 94% of direct December sunlight reaches this height. The young oak against this post, hidden here, needs pruning. The 1.5 m cable reaches the enclosure.'
		)
	},
	{
		id: 'eclate', version: 'A', title: t('Vue éclatée', 'Exploded view'), groups: [...ports, ...kit, 'baseLid'], ivory: [...localPorts, ...kit, 'ivoryLid'],
		target: [0, 127, -7], angle: [213, 222, 505], width: 462,
		lift: { plate: 70, plateBolts: 70, board: 111, sockets: 111, bolts: 111, stick: 152, baseLid: 185, ivoryLid: 185 },
		labels: [[t('Couvercle', 'Lid'), 0, 0, 251], ['Heltec', 31, 7, 184], ['NB-A', 13, -7, 130], ['PETG', -29, -10, 80], [t('Fond', 'Base'), -17, -50, 26]],
		detail: t(
			'De bas en haut : fond du coffret, platine PETG, circuit NB-A sur ses quatre plots, Heltec sur les barrettes, puis couvercle à joint. Les faisceaux sont masqués pour montrer l’ordre des pièces.',
			'From bottom to top: enclosure base, PETG mounting plate, NB-A board on four standoffs, Heltec on its headers and the gasketed lid. The wiring harnesses are hidden to show the assembly order.'
		)
	},
	{
		id: 'ferme', version: 'A', title: t('Coffret fermé', 'Closed enclosure'), groups: [...ports, 'baseLid', ...harness], ivory: [...localPorts, 'ivoryLid', ...harness],
		target: [36, 34, -4], angle: [99, 385, 207], width: 414,
		labels: [['SMA', 50, 65, 36], ['M8', -89, -101, 37], [t('Sonde', 'Probe'), 141, -34, 37]],
		detail: t(
			'C’est l’ensemble à préparer à Montréal. Les deux câbles sortent par le bas, chacun dans son presse-étoupe. En France, fixe le coffret fermé, la sonde et le kit AxON, branche la fiche M8 puis allume la V50.',
			'Prepare this assembly in Montréal. Both cables exit through the bottom, each through its own gland. In France, mount the closed enclosure, probe and AxON kit, plug in the M8 connector, then turn on the V50.'
		)
	},
	{
		id: 'platine', title: t('Platine PETG', 'PETG mounting plate'), groups: ['base', ...plate], ivory: ['ivory', ...plate],
		target: [0, 22, 0], angle: [23, 460, 94], width: 276,
		labels: [[t('Jonctions', 'Splices'), -39, 0, 12], [t('Plots NB-A', 'NB-A posts'), 22, 5, 17], [t('Fixation', 'Mount'), 54, -39, 11]],
		detail: t(
			'La pièce de 128 × 90 mm se fixe sur les plots internes, sans traverser le fond. Présente un gabarit avant impression. Les quatre plots de droite portent la NB-A ; réserve la gauche aux jonctions du W265.',
			'The 128 × 90 mm plate attaches to the internal posts without piercing the base. Check a template before printing. The four posts on the right support the NB-A. Leave the left side free for the W265 splices.'
		)
	},
	{
		id: 'antenne', title: t('Antenne LoRa', 'LoRa antenna'), groups: ['radio', 'coax', 'stick'],
		target: [43, 32, -64], angle: [31, 450, 72], width: 263,
		labels: [['E2', 37.4, 23.88, 33], ['SMA', 50, 56, 36], ['868 MHz', 50, 110, 36]],
		detail: t(
			'Paroi masquée. Le coaxial de 50 Ω se clipse sur E2 LoRa, pas sur le Wi-Fi. Maintiens-le sans pli ni traction. Visse l’antenne 868 MHz sur la traversée SMA femelle avant toute mise sous tension.',
			'Wall hidden. The 50 Ω coax snaps onto E2 LoRa, not Wi-Fi. Secure it without kinks or tension. Screw the 868 MHz antenna onto the female SMA bulkhead before applying power.'
		)
	},
	{
		id: 'sonde', version: 'A', title: t('Sonde A02YYUW', 'A02YYUW probe'), groups: ['board', 'sockets', 'stick', 'probe'],
		target: [82, 22, 33], angle: [0, 460, 105], width: 248,
		labels: [['J3', 6, -22, 31], [t('RX isolé', 'Insulated RX'), 9, -35, 23], ['A02YYUW', 141, -34, 36]],
		detail: t(
			'USB en haut, lis le bornier J3 de la NB-A de gauche à droite : VCC, GND, vide, TX. Isole le fil RX de la sonde. Identifie les fils par la fiche DFRobot, pas par la couleur du rendu. Sur la potence, les deux disques regardent l’eau.',
			'With USB at the top, read NB-A terminal block J3 from left to right: VCC, GND, empty, TX. Insulate the probe’s RX wire. Identify wires from the DFRobot datasheet, not the colours in the render. On the mounting arm, both discs face the water.'
		)
	},
	{
		id: 'carte', version: 'A', title: t('Carte équipée', 'Populated board'), groups: ['board', 'sockets', 'stick'],
		target: [22, 24, -3], angle: [65, 400, 170], width: 132,
		labels: [[t('J3 · Sonde', 'J3 · Probe'), 6, -22, 31], ['Heltec V3', 33, 2, 34], ['R1', 13, 3, 22], ['C1', 0, -6, 25]],
		detail: t(
			'La Heltec s’emboîte sur deux supports. Les contacts à vis reçoivent trois fils de la sonde. Le troisième emplacement reste vide. Utilise la vue dessous pour repérer les soudures et vérifier le passage du connecteur batterie.',
			'The Heltec plugs into two sockets. Three probe wires go to the screw terminals. Leave the third position empty. Use the bottom view to find the solder joints and check battery connector clearance.'
		)
	},
	{
		id: 'pcb', version: 'A', title: t('PCB nu', 'Bare PCB'), groups: ['board'], target: [22, 18, -3], angle: [0, 410, 0.1], width: 114,
		labels: [['J1 · Ve / GND', 20.84, 27.23, 18.6], ['J2 · GPIO18', 41.16, 8.18, 18.6], ['J3', 6, -22.5, 18.6]],
		detail: t(
			'Circuit optionnel NB-A de 70 × 64 mm. Le contour, les pastilles et les perçages viennent de KiCad. L’encoche du haut dégage la fiche batterie, celle du bas l’antenne intégrée. Vérifie le gabarit papier avant commande.',
			'Optional 70 × 64 mm NB-A board. The outline, pads and holes come from KiCad. The top notch clears the battery plug and the bottom one clears the built-in antenna. Check the paper template before ordering.'
		)
	},
	{
		id: 'maison', title: t('Récepteur maison', 'Home receiver'), groups: ['house', 'receiver'],
		target: [4, 13, -40], angle: [75, 430, 194], width: 275,
		labels: [['USB 5 V', 0, 56, 15.1], ['ESPHome', 0, 0, 16], ['LoRa', 13, 96, 16]],
		detail: t(
			'Une seconde Heltec sans NB-A, sur USB 5 V dédié. Oriente son antenne verticalement côté est-nord-est et garde une bonne couverture Wi-Fi. Ce boîtier intérieur peut être imprimé ; le dessin est une proposition, pas un fichier prêt à imprimer.',
			'A second Heltec without an NB-A, on a dedicated 5 V USB supply. Mount the antenna vertically on the east-northeast side and ensure good Wi-Fi coverage. The indoor case could be printed, but this illustration is a concept, not a print-ready model.'
		)
	},
	{
		id: 'ouvert', version: 'A', title: t('Secours sur pack', 'Battery backup option'), groups: [...kit, 'backup', 'pack', 'radio', 'sensorPort', 'coax', 'probe'],
		target: [36, 24, -12], angle: [49, 460, 175], width: 401,
		labels: [[t('Pack 1S2P', '1S2P pack'), -46, 0, 35], ['Heltec', 33, 15, 36], ['A02YYUW', 141, -34, 34], ['868 MHz', 50, 108, 40]],
		detail: t(
			'C · Alternative sans solaire. Débranche tout le faisceau solaire et l’USB avant de brancher le pack 1S2P sur JP1. Ce n’est pas une seconde batterie à raccorder en parallèle.',
			'C · Battery-only alternative. Disconnect the entire solar harness and USB before connecting the 1S2P pack to JP1. This is not a second battery to wire in parallel.'
		)
	}
]);

export const stationAnchors = station.fr.flatMap(({ id, ivory }) => ivory ? [id, `${id}-ivoire`] : [id]);
