import { language } from './i18n/index.svelte';

/** `85` → `1 h 25 min`. */
export function duration(minutes: number): string {
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	if (hours === 0) return `${rest} min`;
	return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function fileSize(bytes: number): string {
	const [value, unit] = bytes < 1024 * 1024 ? [bytes / 1024, 'KB'] : [bytes / 1024 / 1024, 'MB'];
	const digits = { maximumFractionDigits: value < 10 ? 1 : 0 };
	return `${Math.max(value, 0.1).toLocaleString(language.locale, digits)} ${unit}`;
}
