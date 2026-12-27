import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const query = { page: pageOf(url), limit: 50 };
	await parent();
	return { list: await body(api.GET('/v1/audit', { params: { query } })) };
};
