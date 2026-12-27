import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { pageOf } from '#lib/paging.ts';
import type { ProjectStatus } from '#lib/projects.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent, url }) => {
	depends(TASKS);
	const status = url.searchParams.get('status') as ProjectStatus | null;
	const query = { page: pageOf(url), limit: 25, status: status ?? undefined };
	await parent();
	return { status, projects: await body(api.GET('/v1/projects', { params: { query } })) };
};
