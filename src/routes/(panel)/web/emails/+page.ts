import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const q = url.searchParams.get('q') || undefined;
	const query = { page: pageOf(url), limit: 25, q };
	await parent();
	return { q, list: await body(api.GET('/v1/web/sent-emails', { params: { query } })) };
};
