// Heights in cm above the bottom, estimated from the photos.
export const probe = 26, overflow = 95, drained = 11;

export function loop(water: number) {
	const above = Math.max(0, water - probe);
	return { above, current: 4 + above * 0.08, dry: above < 1.5 };
}
