import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type Recurrence = Schemas['Recurrence'];

export const recurrences = (): Record<Recurrence, string> => ({
	NONE: t('No se repite'),
	DAILY: t('Cada día'),
	WEEKLY: t('Cada semana'),
	MONTHLY: t('Cada mes')
});

/** Una línea por elemento; las vacías se descartan. */
export const lines = (text: string) =>
	text
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);
