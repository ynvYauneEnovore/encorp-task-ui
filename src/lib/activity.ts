import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';
import { statuses, type TaskStatus } from './tasks';

/** Lo que hizo la persona, en una frase sin su nombre. */
export function deed({ kind, status, repository }: Schemas['Activity']): string {
	switch (kind) {
		case 'commit':
			return t('subió un commit a {repository}', { repository: repository ?? '' });
		case 'task_created':
			return t('creó una tarea');
		case 'task_done':
			return t('terminó una tarea');
		case 'task_moved':
			return t('movió una tarea a {status}', {
				status: statuses[status as TaskStatus]?.label ?? status ?? ''
			});
	}
}
