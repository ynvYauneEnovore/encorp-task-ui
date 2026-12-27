import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { pageOf } from '#lib/paging.ts';
import { session } from '#lib/session.svelte.ts';
import { readFilters } from '#lib/task-filters.ts';
import { statuses, type TaskStatus } from '#lib/tasks.ts';
import type { PageLoad } from './$types';

const PER_COLUMN = 50;

export const load: PageLoad = async ({ depends, parent, url }) => {
	depends(TASKS);
	const filters = readFilters(url.searchParams);
	const status = url.searchParams.get('status') as TaskStatus | null;
	const asList = url.searchParams.get('view') === 'list';
	const page = pageOf(url);
	await parent();

	const read = (query: typeof filters) => body(api.GET('/v1/tasks', { params: { query } }));
	const [projects, list, columns] = await Promise.all([
		session.can('project:read')
			? body(api.GET('/v1/projects', { params: { query: { limit: 100 } } }))
			: null,
		asList ? read({ ...filters, status: status ?? undefined, page, limit: 25 }) : null,
		asList
			? []
			: Promise.all(
					(Object.keys(statuses) as TaskStatus[]).map(async (status) => ({
						status,
						tasks: await read({ ...filters, status, limit: PER_COLUMN })
					}))
				)
	]);
	return { filters, status, projects: projects?.data ?? [], list, columns };
};
