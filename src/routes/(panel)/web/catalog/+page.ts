import { api, body } from '#lib/api/client.ts';
import { readPostOptions } from '#lib/post-options.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent }) => {
	await parent();
	const [options, team] = await Promise.all([readPostOptions(), body(api.GET('/v1/web/team'))]);
	return { ...options, team: team.data };
};
