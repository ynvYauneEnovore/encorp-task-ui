import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { CommentStatus } from '#lib/website.ts';
import type { PageLoad } from './$types';

/** Con `id` en la dirección, como la traen los avisos, muestra solo ese comentario. */
export const load: PageLoad = async ({ parent, url }) => {
	const id = url.searchParams.get('id') || undefined;
	const status = (url.searchParams.get('status') || undefined) as CommentStatus | undefined;
	const query = id ? { id } : { page: pageOf(url), limit: 25, status };
	await parent();
	return { id, status, list: await body(api.GET('/v1/web/comments', { params: { query } })) };
};
