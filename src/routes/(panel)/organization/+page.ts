import { api, body } from '#lib/api/client.ts';
import { pageOf } from '#lib/paging.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, url }) => {
	const query = { page: pageOf(url), limit: 25 };
	await parent();
	const [current, all] = await Promise.all([
		session.can('tenant:update') ? body(api.GET('/v1/tenant')) : null,
		session.me?.platform_admin ? body(api.GET('/v1/tenants', { params: { query } })) : null
	]);
	return { current: current?.data ?? null, all };
};
