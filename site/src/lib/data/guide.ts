import { MULTICAPTEUR_TUTORIAL as steps, MULTICAPTEUR_PINS, MULTICAPTEUR_BOM, type AssemblyStep } from './projects';
import { checklist } from '$lib/stores/checklist.svelte';

export const parts = [
	{ id: 'esp32', name: 'ESP32', role: 'Carte principale', identify: 'Repère les 19 broches de chaque côté, le blindage métallique ESP32-WROOM-32 et la prise USB-C. Les boutons EN et BOOT sont du côté du port USB.' },
	{ id: 'bh1750', name: 'BH1750', role: 'Luminosité', identify: 'Cherche la mention GY-302 et la petite fenêtre du capteur de lumière. La cinquième broche ADDR sert à changer son adresse.' },
	{ id: 'bme280', name: 'BME280', role: 'Climat', identify: 'La puce métallique a un minuscule orifice. Vérifie la variante GY-BME280-3.3V. Sur certaines cartes, SDA et SCL sont notées SDI et SCK. Ne confonds pas BME280 et BMP280.' },
	{ id: 'scd41', name: 'SCD41', role: 'CO₂', identify: 'Repère le boîtier doré à membrane blanche. Il doit être monté sur un circuit avec les quatre connexions d’alimentation et de données. Ne touche pas la membrane.' },
	{ id: 'inmp441', name: 'INMP441', role: 'Niveau sonore', identify: 'Cherche les six contacts, dont la sélection de canal L/R. L’orifice acoustique peut se trouver au dos : ne le bouche ni avec de la soudure ni avec le boîtier.' },
	{ id: 'ld2410c', name: 'LD2410C', role: 'Présence', identify: 'Vérifie la lettre C et le pas de 2,54 mm entre les cinq contacts. Oriente la face avec les pistes d’antenne vers la pièce.' },
	{ id: 'pms5003', name: 'PMS5003', role: 'Particules fines', identify: 'Option : repère le connecteur 8 broches au pas de 1,25 mm et son adaptateur. Confirme le sens de numérotation avec la fiche du câble, pas avec sa couleur.' }
].map(part => ({
	...part,
	image: `/modules/${part.id}.webp`,
	step: part.id === 'esp32' ? 4 : steps.find(step => step.module === part.id)!.number
}));

export const sensors = parts.filter(part => part.id !== 'esp32');
export type Part = (typeof parts)[number];

export const finishes = [
	{
		id: 'soude', anchor: 'soude', title: 'Carte soudée', detail: 'Montage sans plaque d’essai',
		description: 'Les barrettes sont soudées à une carte support. Ses pistes remplacent les fils Dupont. Seul le PMS5003 optionnel nécessite un petit faisceau amovible. Retourne la carte pour voir les soudures.'
	},
	{
		id: 'ouvert', anchor: 'boitier', title: 'Boîtier ouvert', detail: 'Implantation des capteurs',
		description: 'Les fentes à gauche sont prévues pour le PMS5003. À droite, le SCD41 et le BME280 sont écartés de l’ESP32 et du radar. Les découpes de la carte visent à limiter la chaleur transmise aux capteurs.'
	},
	{
		id: 'ferme', anchor: 'boitier-ferme', title: 'Boîtier fermé', detail: 'Façade et aérations',
		description: 'La fenêtre ronde laisse passer la lumière vers le BH1750. Les petits trous dégagent le micro. Le radar vise la pièce à travers le plastique, sans écran métallique. Le port USB-C reste accessible en façade.'
	},
	{
		id: 'eclate', anchor: 'boitier-eclate', title: 'Vue éclatée', detail: 'Socle, carte et couvercle',
		description: 'Le socle porte la carte sur quatre entretoises pour que les soudures ne touchent pas le fond. Le couvercle vient au-dessus des modules, sans appuyer sur la membrane du SCD41 ni pincer le câble du PMS5003.'
	}
] as const;
export type Finish = (typeof finishes)[number];

const colors: Record<string, string> = {
	'3V3': '#e13d39', '5V': '#eb7805', GND: '#55565b', GPIO21: '#008cb6', GPIO22: '#14925b',
	GPIO25: '#7d4fc0', GPIO32: '#008cb6', GPIO33: '#14925b', GPIO16: '#008cb6',
	GPIO17: '#14925b', GPIO14: '#008cb6', GPIO27: '#14925b'
};

export function connections(module: string) {
	return MULTICAPTEUR_PINS.filter(pin => pin.moduleId === module).flatMap(pin => {
		const targets = pin.espPin.split(' / ');
		return pin.modulePin.split(' / ').map((label, i) => {
			const name = label.replace(/ [←→]/, '');
			const target = targets[i] ?? targets[0];
			const terminal = target.split(' ')[0];
			return { name, target, terminal, color: colors[terminal], id: `${module}_${name.replace(/\W/g, '')}` };
		});
	});
}

export type Connection = ReturnType<typeof connections>[number];

export const twoDigits = (n: number) => String(n).padStart(2, '0');

export const isComplete = (step: AssemblyStep) =>
	checklist.isChecked(step.id) || checklist.isChecked(`${step.id}-skip`);

export function materials() {
	return MULTICAPTEUR_BOM.filter(item =>
		(item.category !== 'pms' && item.category !== 'kit') || checklist.isChecked(`mc-option-${item.category}`)
	);
}
