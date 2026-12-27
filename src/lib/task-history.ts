import type { Schemas } from './api/client';
import { day, t } from './i18n/index.svelte';
import { priorities, statuses, type Priority, type TaskStatus } from './tasks';

const fields = (): Record<string, string> => ({
	title: t('Título'),
	description: t('Descripción'),
	status: t('Estado'),
	priority: t('Prioridad'),
	assigned_membership_id: t('Responsable'),
	milestone_id: t('Hito'),
	due_date: t('Vence'),
	labels: t('Etiquetas')
});

function value(field: string, raw: string | null | undefined): string {
	if (!raw) return t('vacío');
	if (field === 'status') return statuses[raw as TaskStatus]?.label ?? raw;
	if (field === 'priority') return priorities[raw as Priority]?.label ?? raw;
	return field === 'due_date' ? day(raw) : raw;
}

/** Un cambio del historial en una frase. */
export function describe(event: Schemas['TaskEvent']): string {
	const { type, field, old_value, new_value } = event;
	const task = new_value ?? old_value ?? '';
	switch (type) {
		case 'CREATED':
			return t('Creó la tarea');
		case 'CLOSED_BY_COMMIT':
			return t('La terminó con un commit');
		case 'DEPENDENCY_ADDED':
			return t('Ahora espera a {task}', { task });
		case 'DEPENDENCY_REMOVED':
			return t('Ya no espera a {task}', { task });
	}
	if (!field) return type;
	const name = fields()[field] ?? field;
	// La API no guarda el texto anterior de la descripción.
	if (field === 'description') return t('Cambió la descripción');
	return t('{field}: de {old} a {new}', {
		field: name,
		old: value(field, old_value),
		new: value(field, new_value)
	});
}
