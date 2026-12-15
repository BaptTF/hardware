import { bilingual } from '../i18n';
import radiation from '../../../../projects/niveau-bassin/assets/terrain/pvgis-40.json';

export const solarInputs = bilingual(t => [
	{ id: 'wh', name: t('Station à 5 V (Wh sur 24 h)', 'Station at 5 V (Wh over 24 h)'), initial: t('0,30', '0.30'), min: 0.001, max: 240 },
	{ id: 'sun', name: t('Soleil reçu après ombrage (%)', 'Sunlight received after shading (%)'), initial: '25', min: 0, max: 100 },
	{ id: 'freeze', name: t('Jours consécutifs sans recharge', 'Consecutive days without charging'), initial: '14', min: 0, max: 31 }
]);

export function winter(notes: Record<string, string>) {
	const values = solarInputs.fr.map(({ id, initial, min, max }) => {
		const raw = (notes[id] ?? initial).trim();
		const n = Number(raw.replace(',', '.'));
		return raw && n >= min && n <= max ? n : NaN;
	});
	const [load, sun, blocked] = values;
	if (!values.every(Number.isFinite) || !Number.isInteger(blocked)) return null;
	const usage = load / 0.85 + 0.026 * 24;
	const available = 48 * 0.65;
	const days = Math.floor(available / usage);
	const december = radiation.outputs.monthly.fixed[11]['H(i)_d'];
	const harvest = 5 * december * 0.5 * sun / 100;
	const balance = harvest * (31 - blocked) - 31 * usage;
	const recovery = harvest > usage ? Math.ceil(blocked * usage / (harvest - usage)) : null;
	return { usage, days, harvest, balance, recovery, blocked };
}
