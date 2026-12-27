import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const query = { page: pageOf(url), limit: 25, unread: url.searchParams.has('unread') };
	await parent();
	return {
		unread: query.unread,
		list: await body(api.GET('/v1/me/notifications', { params: { query } }))
	};
};
