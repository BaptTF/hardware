import { bilingual } from '../i18n';

export const versions = ['B', 'R', 'A2', 'C'] as const;
export type Version = (typeof versions)[number];

// Runtimes assume a 40 µA sleep current, as in the calculators.
export const solutions = bilingual<{ id: Version; image: string; pick: string; rows: [string, string][] }[]>(t => {
	const labels = [t('En plus', 'Plus'), t('Par an', 'Per year'), t('Entretien', 'Upkeep'), t('Autonomie calculée', 'Calculated runtime'),
		t('À poser', 'To install'), t('À souder', 'To solder'), t('Bassin vidé l’hiver', 'Pond drained in winter'), t('Point faible', 'Weak point')];
	const rows = (...values: string[]) => values.map((value, i) => [labels[i], value] as [string, string]);
	return [
		{
			id: 'B', image: 'coffret-b',
			pick: t('Le bassin est vidé l’hiver et l’entretien se fait au printemps et à l’automne.', 'The pond is drained in winter and serviced in spring and autumn.'),
			rows: rows(
				t('Composants de la carte, piles, fixations', 'Board components, batteries, mounting'),
				t('Environ 5 € de piles', 'About €5 of batteries'),
				t('Quatre piles, deux fois par an', 'Four cells, twice a year'),
				t('270 jours', '270 days'),
				t('Un coffret sur un poteau, un câble le long du mur', 'One enclosure on a post, one cable along the wall'),
				t('24 pièces (NB-B)', '24 parts (NB-B)'),
				t('Sonde au sec, alerte si l’eau remonte', 'Dry probe, alert if the water rises'),
				t('La glace détruit la sonde si le bassin reste plein', 'Ice destroys the probe if the pond stays full')
			)
		},
		{
			id: 'R', image: 'carte-b',
			pick: t('Tu veux la même station, mais tu préfères recharger que jeter.', 'You want the same station but would rather recharge than throw away.'),
			rows: rows(
				t('Composants de la carte, fixations', 'Board components, mounting'),
				t('Presque rien', 'Next to nothing'),
				t('Bloc échangé deux fois par an, rechargé à la maison', 'Pack swapped twice a year, recharged at home'),
				t('216 jours', '216 days'),
				t('Un coffret sur un poteau, un câble le long du mur', 'One enclosure on a post, one cable along the wall'),
				t('24 pièces (NB-B)', '24 parts (NB-B)'),
				t('Sonde au sec, alerte si l’eau remonte', 'Dry probe, alert if the water rises'),
				t('Moins de réserve : la veille doit rester sous 86 µA', 'Less reserve: sleep current must stay below 86 µA')
			)
		},
		{
			id: 'A2', image: 'alimentation',
			pick: t('Le bassin reste plein l’hiver, ou tu veux moins d’entretien.', 'The pond stays full in winter, or you want less maintenance.'),
			rows: rows(
				t('Kit solaire à 147 $ US, potence, mât', 'US$147 solar kit, arm, mast'),
				t('Presque rien', 'Next to nothing'),
				t('Nettoyer le panneau et la sonde', 'Clean the panel and probe'),
				t('Soleil, plus 31 jours de réserve', 'Sunlight, plus 31 days of reserve'),
				t('Potence, coffret, panneau et mât', 'Arm, enclosure, panel and mast'),
				t('5 pièces (NB-A)', '5 parts (NB-A)'),
				t('Mesure jusqu’au fond', 'Measures down to the bottom'),
				t('Ombre, neige et givre ; potence à régler', 'Shade, snow and frost; arm to align')
			)
		},
		{
			id: 'C', image: 'ouvert',
			pick: t('Rien ne doit toucher l’eau et tu ne veux pas de panneau.', 'Nothing may touch the water and you do not want a panel.'),
			rows: rows(
				t('Pack 1S protégé, chargeur, potence', 'Protected 1S pack, charger, arm'),
				t('Presque rien', 'Next to nothing'),
				t('Recharger le pack à la maison', 'Recharge the pack at home'),
				t('Plus d’un an', 'Over a year'),
				t('Potence et coffret', 'Arm and enclosure'),
				t('5 pièces (NB-A)', '5 parts (NB-A)'),
				t('Mesure jusqu’au fond', 'Measures down to the bottom'),
				t('Lithium : jamais chargé sous 0 °C ; potence à régler', 'Lithium: never charge below 0 °C; arm to align')
			)
		}
	];
});

export const rejected = bilingual<[string, [string, string][]][]>(t => [
	[t('Capteurs', 'Sensors'), [
		['JSN-SR04T', t('Très bon marché, mais aveugle à moins de 25 cm et de qualité variable.', 'Very cheap, but blind below 25 cm and uneven in quality.')],
		[t('Radar', 'Radar'), t('Précis, mais trop gourmand pour des piles.', 'Accurate, but draws too much for batteries.')],
		[t('Flotteurs', 'Float switches'), t('Deux seuils seulement, aucune hauteur. Utiles en complément.', 'Two thresholds only, no level. Useful as a backup.')],
		[t('Laser', 'Laser'), t('Le faisceau traverse l’eau claire.', 'The beam goes through clear water.')]
	]],
	[t('Énergie', 'Power'), [
		[t('Batterie USB du commerce', 'USB power bank'), t('Se coupe toute seule quand la carte dort.', 'Switches itself off while the board sleeps.')],
		[t('Panneau et chargeur CN3791', 'Panel and CN3791 charger'), t('Rien n’empêche la charge sous 0 °C, qui abîme les accus.', 'Nothing prevents charging below 0 °C, which damages the cells.')]
	]]
]);
