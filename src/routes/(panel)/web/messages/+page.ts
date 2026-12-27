import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import type { MessageStatus } from '#lib/website.ts';
import type { PageLoad } from './$types';

/** Con `id` en la dirección, como la traen los avisos, abre solo ese mensaje. */
export const load: PageLoad = async ({ parent, url }) => {
	const id = url.searchParams.get('id') || undefined;
	const status = (url.searchParams.get('status') || undefined) as MessageStatus | undefined;
	const q = url.searchParams.get('q') || undefined;
	await parent();
	if (id) {
		const [list, team, sent] = await Promise.all([
			body(api.GET('/v1/web/messages', { params: { query: { id } } })),
			body(api.GET('/v1/web/team')),
			body(api.GET('/v1/web/sent-emails', { params: { query: { message_id: id, limit: 100 } } }))
		]);
		return { id, status, q, list, team: team.data, sent: sent.data };
	}
	const query = { page: pageOf(url), limit: 25, status, q };
	const list = await body(api.GET('/v1/web/messages', { params: { query } }));
	return { id, status, q, list, team: [], sent: [] };
};
