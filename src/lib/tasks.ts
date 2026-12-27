import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type Task = Schemas['Task'];
export type TaskStatus = Schemas['TaskStatus'];
export type Priority = Schemas['Priority'];

interface Look {
	label: string;
	tone: string;
}

/** En el orden en que avanza una tarea. */
export const statuses: Record<TaskStatus, Look> = {
	BACKLOG: {
		get label() {
			return t('Pendiente');
		},
		tone: ''
	},
	TODO: {
		get label() {
			return t('Por hacer');
		},
		tone: 'badge-info'
	},
	IN_PROGRESS: {
		get label() {
			return t('En curso');
		},
		tone: 'badge-accent'
	},
	TESTING: {
		get label() {
			return t('En pruebas');
		},
		tone: 'badge-warning'
	},
	DONE: {
		get label() {
			return t('Terminada');
		},
		tone: 'badge-success'
	}
};

export const priorities: Record<Priority, Look> = {
	LOW: {
		get label() {
			return t('Baja');
		},
		tone: ''
	},
	MEDIUM: {
		get label() {
			return t('Media');
		},
		tone: 'badge-info'
	},
	HIGH: {
		get label() {
			return t('Alta');
		},
		tone: 'badge-warning'
	},
	CRITICAL: {
		get label() {
			return t('Crítica');
		},
		tone: 'badge-danger'
	}
};

/** Etiquetas escritas con comas. */
export const labelsOf = (text: string) =>
	text
		.split(',')
		.map((label) => label.trim())
		.filter(Boolean);
