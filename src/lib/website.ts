import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type MessageStatus = Schemas['MessageStatus'];
export type CommentStatus = Schemas['CommentStatus'];

type Labels<K extends string> = Record<K, { label: string; tone: string }>;

export const messageStatuses = (): Labels<MessageStatus> => ({
	new: { label: t('Nuevo'), tone: 'badge-accent' },
	read: { label: t('Leído'), tone: '' },
	replied: { label: t('Respondido'), tone: 'badge-success' },
	archived: { label: t('Archivado'), tone: 'badge-warning' },
	spam: { label: t('Spam'), tone: 'badge-danger' }
});

export const commentStatuses = (): Labels<CommentStatus> => ({
	pending: { label: t('Pendiente'), tone: 'badge-warning' },
	approved: { label: t('Aprobado'), tone: 'badge-success' },
	rejected: { label: t('Rechazado'), tone: 'badge-danger' },
	spam: { label: t('Spam'), tone: 'badge-danger' }
});

/** `ids` con el elemento `from` movido un lugar; igual si ya está en el borde. */
export function moved(ids: string[], from: number, step: 1 | -1): string[] {
	const to = from + step;
	if (to < 0 || to >= ids.length) return ids;
	const next = [...ids];
	[next[from], next[to]] = [next[to], next[from]];
	return next;
}
