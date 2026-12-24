import { version } from '$app/environment';

// Images, PDFs and archives are cached for a year: a new build needs new URLs.
export const stationFile = (name: string) => `/bassin/${name}?v=${version}`;
export const stationImage = (id: string) => stationFile(`${id}.webp`);
