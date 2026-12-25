// NB-B on four AA cells: estimated charge per reading, 35% kept in reserve.
export const season = 183;
// NiMH: usable charge left after a season of self-discharge.
export const capacity = { B: 2500, R: 2000 };
const reading = 0.105;

export function runtime(notes: Record<string, string>, id: keyof typeof capacity) {
	const raw = (notes.veille ?? '40').trim().replace(',', '.');
	const sleep = Number(raw), minutes = Number(notes.rythme ?? 30), usable = capacity[id] * 0.65;
	if (!raw || !(sleep >= 0 && sleep <= 10000)) return null;
	const readings = 1440 / minutes * reading;
	const daily = sleep * 0.024 + readings;
	return { sleep, minutes, daily, days: Math.floor(usable / daily), limit: Math.floor((usable / season - readings) / 0.024) };
}
