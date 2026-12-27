import { session } from '#lib/session.svelte.ts';
import type { LayoutLoad } from './$types';

/** Las páginas esperan a `parent()` antes de llamar a la API. */
export const load: LayoutLoad = async ({ url }) => {
	const tenant = url.searchParams.get('tenant');
	await session.start();
	// Los enlaces de avisos y correos dicen a qué organización pertenecen.
	if (tenant) session.choose(tenant);
};
