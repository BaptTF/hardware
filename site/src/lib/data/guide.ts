import { bilingual, type Language } from '../i18n';
import { MULTICAPTEUR_TUTORIAL as steps, MULTICAPTEUR_BOM, type AssemblyStep } from './projects';
import { checklist } from '$lib/stores/checklist.svelte';
export { connections, type Connection } from './wiring';

export const parts = bilingual(t => [
	{ id: 'esp32', name: 'ESP32', role: t('Carte principale', 'Main board'), identify: t(
		'Repère les 19 broches de chaque côté, le blindage métallique ESP32-WROOM-32 et la prise USB-C. Les boutons EN et BOOT sont du côté du port USB.',
		'Look for 19 pins on each side, the ESP32-WROOM-32 metal shield and the USB-C socket. The EN and BOOT buttons are at the USB end.'
	) },
	{ id: 'bh1750', name: 'BH1750', role: t('Luminosité', 'Light'), identify: t(
		'Cherche la mention GY-302 et la petite fenêtre du capteur de lumière. La cinquième broche ADDR sert à changer son adresse.',
		'Look for the GY-302 marking and the small light sensor window. The fifth pin, ADDR, changes the address.'
	) },
	{ id: 'bme280', name: 'BME280', role: t('Climat', 'Climate'), identify: t(
		'La puce métallique a un minuscule orifice. Vérifie la variante GY-BME280-3.3V. Sur certaines cartes, SDA et SCL sont notées SDI et SCK. Ne confonds pas BME280 et BMP280.',
		'The metal package has a tiny opening. Check for the GY-BME280-3.3V variant. Some boards label SDA and SCL as SDI and SCK. Do not confuse the BME280 with the BMP280.'
	) },
	{ id: 'scd41', name: 'SCD41', role: 'CO₂', identify: t(
		'Repère le boîtier doré à membrane blanche. Il doit être monté sur un circuit avec les quatre connexions d’alimentation et de données. Ne touche pas la membrane.',
		'Look for a gold housing with a white membrane. It should be mounted on a board with four power and data connections. Do not touch the membrane.'
	) },
	{ id: 'inmp441', name: 'INMP441', role: t('Niveau sonore', 'Sound level'), identify: t(
		'Cherche les six contacts, dont la sélection de canal L/R. L’orifice acoustique peut se trouver au dos : ne le bouche ni avec de la soudure ni avec le boîtier.',
		'Find the six contacts, including the L/R channel selector. The acoustic port may be on the back. Keep it clear of solder and the enclosure.'
	) },
	{ id: 'ld2410c', name: 'LD2410C', role: t('Présence', 'Presence'), identify: t(
		'Vérifie la lettre C et le pas de 2,54 mm entre les cinq contacts. Oriente la face avec les pistes d’antenne vers la pièce.',
		'Check for the letter C and a 2.54 mm pitch between the five contacts. Point the side with the antenna traces into the room.'
	) },
	{ id: 'pms5003', name: 'PMS5003', role: t('Particules fines', 'Fine particles'), identify: t(
		'Option : repère le connecteur 8 broches au pas de 1,25 mm et son adaptateur. Confirme le sens de numérotation avec la fiche du câble, pas avec sa couleur.',
		'Optional: find the 8-pin, 1.25 mm connector and its adapter. Confirm the numbering direction from the cable datasheet, not the wire colours.'
	) }
].map(part => ({
	...part,
	image: `/modules/${part.id}.webp`,
	step: part.id === 'esp32' ? 4 : steps.fr.find(step => step.module === part.id)!.number
})));

export const sensors = bilingual((_, language) => parts[language].filter(part => part.id !== 'esp32'));
export type Part = (typeof parts.fr)[number];

export const finishes = bilingual(t => [
	{
		id: 'soude', anchor: 'soude', title: t('Carte soudée', 'Soldered board'), detail: t('Montage sans plaque d’essai', 'Assembly without a breadboard'),
		description: t(
			'Sur la MC-A, on soude les supports, les prises et l’alimentation, pas les capteurs. L’ESP32 reste amovible. Les faisceaux courts permettent de placer chaque capteur face à son ouverture. Retourne la carte pour voir les soudures.',
			'Solder the sockets, connectors and power supply to the MC-A, not the sensors. The ESP32 stays removable. Short harnesses let you position each sensor at its opening. Turn the board over to see the solder joints.'
		)
	},
	{
		id: 'ouvert', anchor: 'boitier', title: t('Boîtier ouvert', 'Open enclosure'), detail: t('Implantation des capteurs', 'Sensor placement'),
		description: t(
			'À gauche, le ventilateur du PMS5003 est séparé du reste par une cloison. À droite, le SCD41 et le BME280 sont déportés pour limiter l’échauffement. L’encoche centrale dégage l’antenne de l’ESP32.',
			'A partition on the left separates the PMS5003 fan from the other sensors. On the right, the SCD41 and BME280 sit away from the heat sources. The central cutout leaves the ESP32 antenna clear.'
		)
	},
	{
		id: 'ferme', anchor: 'boitier-ferme', title: t('Boîtier fermé', 'Closed enclosure'), detail: t('Façade et aérations', 'Front panel and vents'),
		description: t(
			'La fenêtre ronde éclaire le BH1750. Les petits trous dégagent le micro. Le radar vise la pièce à travers le plastique. Le câble 5 V arrive sur J9. Pas de prise USB extérieure : retire le DevKit pour le flasher en USB.',
			'The round window lets light reach the BH1750. The small holes expose the microphone. The radar faces into the room through the plastic. The 5 V cable connects to J9. There is no external USB port: remove the DevKit to flash it over USB.'
		)
	},
	{
		id: 'eclate', anchor: 'boitier-eclate', title: t('Vue éclatée', 'Exploded view'), detail: t('Socle, carte et couvercle', 'Base, board and lid'),
		description: t(
			'Quatre entretoises séparent les soudures du fond. Les supports latéraux restent dans le socle. Vérifie à blanc le passage des fils, la retenue des modules et la hauteur disponible sous le couvercle.',
			'Four standoffs keep the solder joints off the bottom. The side supports stay in the base. Do a dry fit to check cable routing, module retention and clearance under the lid.'
		)
	},
	{
		id: 'pcb', anchor: 'pcb-nu', title: t('PCB nu', 'Bare PCB'), detail: t('Perçages et marquages', 'Holes and markings'),
		description: t(
			'Carte MC-A de 96 × 60 mm exportée depuis KiCad. Oriente l’encoche de l’antenne vers le haut. Les pastilles carrées repèrent le premier contact des connecteurs. Utilise le PDF à 100 % pour tester l’entraxe, jamais une capture.',
			'A 96 × 60 mm MC-A board exported from KiCad. Orient it with the antenna notch at the top. Square pads mark pin 1 on the connectors. Use the PDF at 100% scale to check spacing, never a screenshot.'
		)
	},
	{
		id: 'equipe', anchor: 'pcb-equipe', title: t('PCB équipé', 'Populated PCB'), detail: t('Sans les faisceaux', 'Without wiring harnesses'),
		description: t(
			'J1 et J2 reçoivent le DevKit. À gauche, U1 produit le 3,3 V des capteurs. Le cavalier orange J10 est ici en position RUN. Enlève-le avant les premiers tests à vide. J11 reste sans broches pour le multimètre.',
			'J1 and J2 hold the DevKit. On the left, U1 supplies 3.3 V to the sensors. The orange J10 jumper is shown in RUN. Remove it before the first no-load tests. Leave J11 unpopulated for meter probes.'
		)
	}
] as const);
export type Finish = (typeof finishes.fr)[number];

export const twoDigits = (n: number) => String(n).padStart(2, '0');

export const isComplete = (step: AssemblyStep) =>
	checklist.isChecked(step.id) || checklist.isChecked(`${step.id}-skip`);

export function materials(language: Language = 'fr') {
	return MULTICAPTEUR_BOM[language].filter(item =>
		(item.category !== 'pms' && item.category !== 'kit') || checklist.isChecked(`mc-option-${item.category}`)
	);
}
