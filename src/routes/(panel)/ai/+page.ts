import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const failed = url.searchParams.has('failed');
	const query = { page: pageOf(url), limit: 25, status: failed ? ('error' as const) : undefined };
	await parent();
	const [list, usage] = await Promise.all([
		body(api.GET('/v1/ai/calls', { params: { query } })),
		body(api.GET('/v1/ai/usage'))
	]);
	return { failed, list, usage: usage.data };
};
