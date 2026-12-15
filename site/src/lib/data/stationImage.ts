import { version } from '$app/environment';

export const stationImage = (id: string) => `/bassin/${id}.webp?v=${version}`;
