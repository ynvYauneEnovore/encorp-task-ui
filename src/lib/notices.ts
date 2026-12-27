import { resolve } from '$app/paths';
import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';
import { statuses, type TaskStatus } from './tasks';

interface Detail {
	to?: TaskStatus;
	excerpt?: string;
	/** En los avisos del sitio: la página que los abre. */
	link?: string;
}

/** La API describe `meta` solo como un objeto. */
export type Notice = Omit<Schemas['Notification'], 'meta'> & { meta?: Detail | null };

/** Lo que pasó, en una frase. */
export function headline({ type, actor_name, meta }: Notice): string {
	const name = actor_name ?? t('Alguien');
	switch (type) {
		case 'ASSIGNED':
			return t('{name} te asignó una tarea', { name });
		case 'STATUS_CHANGED': {
			const status = meta?.to ? statuses[meta.to].label : '…';
			return t('{name} movió tu tarea a {status}', { name, status });
		}
		case 'COMMENT':
			return t('{name} comentó una tarea', { name });
		case 'MENTION':
			return t('{name} te mencionó', { name });
		case 'CLOSED_BY_COMMIT':
			return t('{name} terminó tu tarea con un commit', { name });
		case 'WEB_MESSAGE':
			return t('{name} escribió desde la web', { name });
		case 'WEB_COMMENT':
			return t('{name} comentó en el blog', { name });
	}
}

/** Las primeras palabras del comentario, si el aviso las trae. */
export function excerpt({ meta }: Notice): string {
	return meta?.excerpt ?? '';
}

/** La página donde se atiende el aviso; nulo si su tarea ya no existe. */
export function destination({ type, task_id, meta }: Notice): string | null {
	const id = new URLSearchParams(meta?.link?.split('?')[1]).get('id') ?? '';
	switch (type) {
		case 'WEB_MESSAGE':
			return resolve(`/(panel)/web/messages?id=${id}`);
		case 'WEB_COMMENT':
			return resolve(`/(panel)/web/comments?id=${id}`);
		default:
			return task_id ? resolve('/(panel)/tasks/[id]', { id: task_id }) : null;
	}
}
