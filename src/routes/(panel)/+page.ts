import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent }) => {
	depends(TASKS);
	await parent();
	const website = session.can('web:read')
		? body(api.GET('/v1/web/summary')).then(({ data }) => data)
		: null;
	if (!session.can('task:read')) return { counts: null, tasks: [], website: await website };
	const [counts, tasks, summary] = await Promise.all([
		body(api.GET('/v1/tasks/counts')),
		body(api.GET('/v1/tasks', { params: { query: { scope: 'mine', limit: 8 } } })),
		website
	]);
	return { counts: counts.data, tasks: tasks.data, website: summary };
};
