import type { Socket } from 'socket.io-client';
import { loadConfig } from './config';
import { session } from './session.svelte';

export interface Viewer {
	staff_id: string;
	name: string;
	avatar_url: string | null;
}

/** Lo que envía la API. Trae identificadores: el contenido se vuelve a pedir con permisos. */
export interface LiveEvents {
	task_updated: { task_id: string; project_id: string };
	task_comment: { task_id: string };
	task_dependency: { task_id: string };
	task_attachment: { task_id: string };
	task_presence: { task_id: string; viewers: Viewer[] };
	task_typing: { task_id: string; staff_id: string; name: string; typing: boolean };
	notification: { type: string };
	github_sync: {
		project_id: string;
		inserted: number;
		failed: { repository: string; detail: string }[];
	};
}

/** Pasa por la etiqueta `depends` de las páginas que muestran tareas. */
export const TASKS = 'worker:tasks';

class Live {
	#socket = $state.raw<Socket | null>(null);
	/** Cambia en cada entrada: tras un corte hay que volver a leer lo que se perdió. */
	joined = $state(0);

	async start() {
		const [{ api }, { io }] = await Promise.all([loadConfig(), import('socket.io-client')]);
		const socket = io(api);
		socket.on('connect', async () => {
			const token = await session.token();
			socket.emit('subscribe', { token }, ({ subscribed }: { subscribed: boolean }) => {
				if (subscribed) this.joined++;
			});
		});
		// La API corta a quien cambió de permisos; en ese caso la librería no reconecta sola.
		socket.on('disconnect', (reason) => {
			if (reason !== 'io server disconnect') return;
			socket.connect();
			void session.refresh().catch(() => {});
		});
		this.#socket = socket;
		return () => {
			socket.close();
			this.#socket = null;
		};
	}

	/** Escucha hasta que se llame a la función devuelta. */
	on<Name extends keyof LiveEvents>(name: Name, handler: (event: LiveEvents[Name]) => void) {
		const socket = this.#socket;
		const listener = handler as (event: unknown) => void;
		socket?.on<string>(name, listener);
		return () => {
			socket?.off<string>(name, listener);
		};
	}

	/** Avisa que se está viendo una tarea hasta que se llame a la función devuelta. */
	watch(taskId: string) {
		const socket = this.#socket;
		socket?.emit('task_watch', { task_id: taskId }, () => {});
		return () => {
			socket?.emit('task_unwatch', { task_id: taskId });
		};
	}

	typing(taskId: string, typing: boolean) {
		this.#socket?.emit('task_typing', { task_id: taskId, typing });
	}
}

export const live = new Live();
