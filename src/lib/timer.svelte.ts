import { api, body, type Schemas } from './api/client';

/** El cronómetro de la persona: uno solo, en cualquiera de sus organizaciones. */
class Timer {
	session = $state.raw<Schemas['WorkSession'] | null>(null);

	async refresh() {
		this.session = (await body(api.GET('/v1/me/work-session'))).data ?? null;
	}

	/** Empezar en otra tarea cierra la anterior. */
	async start(taskId: string) {
		const params = { path: { id: taskId } };
		this.session = (await body(api.POST('/v1/tasks/{id}/work-sessions', { params }))).data;
	}

	async stop() {
		try {
			await body(api.DELETE('/v1/me/work-session'));
		} finally {
			// Pudo detenerse desde otro equipo.
			await this.refresh();
		}
	}
}

export const timer = new Timer();
