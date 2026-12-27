import { api, body } from '#lib/api/client.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

/** Los periodos que ofrece la pantalla; la API admite hasta un año. */
export const _periods = [7, 30, 90, 365];

export const load: PageLoad = async ({ parent, url }) => {
	const days = Number(url.searchParams.get('days'));
	const query = {
		project_id: url.searchParams.get('project_id') ?? undefined,
		days: _periods.includes(days) ? days : 30
	};
	await parent();
	const [report, projects] = await Promise.all([
		body(api.GET('/v1/reports/summary', { params: { query } })),
		session.can('project:read')
			? body(api.GET('/v1/projects', { params: { query: { limit: 100 } } }))
			: null
	]);
	return { query, report: report.data, projects: projects?.data ?? [] };
};
