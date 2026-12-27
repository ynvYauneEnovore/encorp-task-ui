import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent }) => {
	depends(TASKS);
	await parent();
	if (!session.can('task:read')) return { counts: null, tasks: [] };
	const [counts, tasks] = await Promise.all([
		body(api.GET('/v1/tasks/counts')),
		body(api.GET('/v1/tasks', { params: { query: { scope: 'mine', limit: 8 } } }))
	]);
	return { counts: counts.data, tasks: tasks.data };
};
