import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent, params }) => {
	depends(TASKS);
	const path = { id: params.id };
	const options = { params: { path, query: { limit: 100 } } };
	await parent();
	const [{ data: task }, comments, history, subtasks, dependencies, files, time, commits] =
		await Promise.all([
			body(api.GET('/v1/tasks/{id}', { params: { path } })),
			body(api.GET('/v1/tasks/{id}/comments', options)),
			body(api.GET('/v1/tasks/{id}/history', options)),
			body(api.GET('/v1/tasks', { params: { query: { parent_task_id: params.id, limit: 100 } } })),
			body(api.GET('/v1/tasks/{id}/dependencies', { params: { path } })),
			body(api.GET('/v1/tasks/{id}/attachments', { params: { path } })),
			body(api.GET('/v1/tasks/{id}/work-sessions', { params: { path } })),
			body(api.GET('/v1/tasks/{id}/commits', { params: { path } }))
		]);

	// A quien solo tiene asignada la tarea, el proyecto le responde 404.
	const project = { params: { path: { id: task.project_id } } };
	// La tarea superior puede no ser visible para quien solo tiene asignada la subtarea.
	const parentTask = task.parent_task_id
		? await body(api.GET('/v1/tasks/{id}', { params: { path: { id: task.parent_task_id } } })).then(
				({ data }) => data,
				() => null
			)
		: null;
	const [milestones, people] = session.can('task:update')
		? await Promise.all([
				body(api.GET('/v1/projects/{id}/milestones', project)).then(
					({ data }) => data,
					() => []
				),
				readPeople(task.project_id)
			])
		: [[], []];
	return {
		task,
		parentTask,
		comments: comments.data,
		history: history.data,
		// La API las entrega de la más nueva a la más vieja; aquí importa el orden en que se crearon.
		subtasks: { ...subtasks, data: subtasks.data.reverse() },
		dependencies: dependencies.data,
		files: files.data,
		time: time.data,
		commits: commits.data,
		milestones,
		people
	};
};

/** Toda la organización si se puede leer; si no, el equipo del proyecto. */
async function readPeople(projectId: string): Promise<{ id: string; name: string }[]> {
	if (session.can('membership:read')) {
		const members = await body(api.GET('/v1/members', { params: { query: { limit: 100 } } }));
		return members.data
			.filter(({ is_active }) => is_active)
			.map(({ id, full_name }) => ({ id, name: full_name }));
	}
	const team = await body(
		api.GET('/v1/projects/{id}/members', { params: { path: { id: projectId } } })
	).catch(() => ({ data: [] }));
	return team.data.map(({ membership_id, full_name }) => ({ id: membership_id, name: full_name }));
}
