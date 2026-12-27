import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type Project = Schemas['Project'];
export type ProjectStatus = Schemas['ProjectStatus'];

export const projectStatuses = (): Record<ProjectStatus, { label: string; tone: string }> => ({
	ACTIVE: { label: t('Activo'), tone: 'badge-success' },
	ON_HOLD: { label: t('En pausa'), tone: 'badge-warning' },
	COMPLETED: { label: t('Completado'), tone: '' }
});

/** Clave sugerida a partir del nombre: `Tienda en línea` → `TEL`, `Portal` → `PORT`. */
export function suggestKey(name: string): string {
	const words = name
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toUpperCase()
		.split(/[^A-Z0-9]+/)
		.filter((word) => /^[A-Z]/.test(word));
	return words.length > 1
		? words
				.slice(0, 4)
				.map((word) => word[0])
				.join('')
		: (words[0] ?? '').slice(0, 4);
}
