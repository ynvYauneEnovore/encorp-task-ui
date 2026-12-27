import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { PostStatus } from '#lib/posts.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const status = (url.searchParams.get('status') || undefined) as PostStatus | undefined;
	const q = url.searchParams.get('q') || undefined;
	const query = { page: pageOf(url), limit: 25, status, q };
	await parent();
	return { status, q, list: await body(api.GET('/v1/web/posts', { params: { query } })) };
};
