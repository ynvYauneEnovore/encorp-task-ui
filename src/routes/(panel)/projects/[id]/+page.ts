import { api, body } from '#lib/api/client.ts';
import { TASKS } from '#lib/live.svelte.ts';
import { session } from '#lib/session.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ depends, parent, params }) => {
	depends(TASKS);
	const options = { params: { path: { id: params.id } } };
	await parent();
	const [project, team, milestones, repositories, templates, members] = await Promise.all([
		body(api.GET('/v1/projects/{id}', options)),
		body(api.GET('/v1/projects/{id}/members', options)),
		body(api.GET('/v1/projects/{id}/milestones', options)),
		body(api.GET('/v1/projects/{id}/repositories', options)),
		session.can('task:read') ? body(api.GET('/v1/projects/{id}/templates', options)) : null,
		session.can('project:update') && session.can('membership:read')
			? body(api.GET('/v1/members', { params: { query: { limit: 100 } } }))
			: null
	]);
	return {
		project: project.data,
		team: team.data,
		milestones: milestones.data,
		repositories: repositories.data,
		templates: templates?.data ?? [],
		candidates: members?.data.filter(({ is_active }) => is_active) ?? []
	};
};
