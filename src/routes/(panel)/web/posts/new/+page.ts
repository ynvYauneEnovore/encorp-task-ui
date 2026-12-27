import { readPostOptions } from '#lib/post-options.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent }) => {
	await parent();
	return { options: await readPostOptions() };
};
