import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { pageOf } from '#lib/paging.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent, url }) => {
	depends(TASKS);
	const query = { page: pageOf(url), limit: 50 };
	await parent();
	return { list: await body(api.GET('/v1/activity', { params: { query } })) };
};
