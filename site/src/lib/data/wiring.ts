import type { Language } from '../i18n';
import { MULTICAPTEUR_PINS } from './projects';

const colors: Record<string, string> = {
	'3V3': '#e13d39', '5V': '#eb7805', GND: '#55565b', GPIO21: '#008cb6', GPIO22: '#14925b',
	GPIO25: '#7d4fc0', GPIO32: '#008cb6', GPIO33: '#14925b', GPIO16: '#008cb6',
	GPIO17: '#14925b', GPIO14: '#008cb6', GPIO27: '#14925b'
};

export function connections(module: string, language: Language = 'fr') {
	return MULTICAPTEUR_PINS[language].filter(pin => pin.moduleId === module).flatMap(pin => {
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

// Follow the physical links back to the ESP, not just the selected jumper.
export function path(wire: Connection) {
	if (!wire.color) return [];
	const pins = [wire.id];
	if (wire.id === 'inmp441_LR') pins.push('inmp441_GND');
	if (wire.terminal === 'GPIO21' || wire.terminal === 'GPIO22') pins.push(`bus_${wire.terminal}`);
	if (wire.terminal === 'GND' && !/^(ld2410c|pms5003)_/.test(wire.id)) pins.push('rail_bridge');
	if (['GND', '3V3', '5V'].includes(wire.terminal)) pins.push(`rail_${wire.terminal}`);
	return pins;
}
