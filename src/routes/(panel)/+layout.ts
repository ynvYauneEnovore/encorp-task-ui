import { session } from '#lib/session.svelte.ts';
import type { LayoutLoad } from './$types';

/** Las páginas esperan a `parent()` antes de llamar a la API. */
export const load: LayoutLoad = () => session.start();
