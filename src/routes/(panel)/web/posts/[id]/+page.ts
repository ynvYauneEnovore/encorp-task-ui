import { api, body } from '#lib/api/client.ts';
import { readPostOptions } from '#lib/post-options.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, params }) => {
	await parent();
	const [post, options] = await Promise.all([
		body(api.GET('/v1/web/posts/{id}', { params: { path: { id: params.id } } })),
		readPostOptions()
	]);
	return { post: post.data, options };
};
