import radiation from '../../../../projects/niveau-bassin/assets/terrain/pvgis-40.json';

export const solarInputs = [
	{ id: 'wh', name: 'Station à 5 V (Wh sur 24 h)', initial: '0,30', min: 0.001, max: 240 },
	{ id: 'sun', name: 'Soleil reçu après ombrage (%)', initial: '25', min: 0, max: 100 },
	{ id: 'freeze', name: 'Jours consécutifs sans recharge', initial: '14', min: 0, max: 31 }
];

export function winter(notes: Record<string, string>) {
	const values = solarInputs.map(({ id, initial, min, max }) => {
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
