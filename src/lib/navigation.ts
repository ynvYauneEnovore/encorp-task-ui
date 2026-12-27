import { House } from '@lucide/svelte';
import { t } from './i18n/index.svelte';
import type { Permission } from './session.svelte';

export interface NavItem {
	/** Ruta de SvelteKit; `resolve` la convierte en dirección. */
	route: '/(panel)';
	label: string;
	icon: typeof House;
	/** Sin él, la entrada no se muestra. La API decide de todos modos. */
	permission?: Permission;
}

export interface NavGroup {
	label: string;
	items: NavItem[];
}

const groups = (): NavGroup[] => [
	{ label: t('General'), items: [{ route: '/(panel)', label: t('Inicio'), icon: House }] }
];

export function visibleGroups(can: (permission: Permission) => boolean): NavGroup[] {
	return groups()
		.map((group) => ({
			...group,
			items: group.items.filter(({ permission }) => !permission || can(permission))
		}))
		.filter(({ items }) => items.length > 0);
}

export function isCurrent(href: string, path: string): boolean {
	return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
}
