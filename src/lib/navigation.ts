import { Building2, FolderKanban, House, ListTodo, Users } from '@lucide/svelte';
import { t } from './i18n/index.svelte';
import type { Permission } from './session.svelte';

export interface NavItem {
	/** Ruta de SvelteKit; `resolve` la convierte en dirección. */
	route:
		| '/(panel)'
		| '/(panel)/projects'
		| '/(panel)/tasks'
		| '/(panel)/members'
		| '/(panel)/organization';
	label: string;
	icon: typeof House;
	/** Sin él, la entrada no se muestra. La API decide de todos modos. */
	permission?: Permission;
	/** También la ve quien administra la plataforma, aunque no sea miembro. */
	platform?: true;
}

export interface NavGroup {
	label: string;
	items: NavItem[];
}

const groups = (): NavGroup[] => [
	{ label: t('General'), items: [{ route: '/(panel)', label: t('Inicio'), icon: House }] },
	{
		label: t('Trabajo'),
		items: [
			{
				route: '/(panel)/projects',
				label: t('Proyectos'),
				icon: FolderKanban,
				permission: 'project:read'
			},
			{
				route: '/(panel)/tasks',
				label: t('Tareas'),
				icon: ListTodo,
				permission: 'task:read'
			}
		]
	},
	{
		label: t('Administración'),
		items: [
			{
				route: '/(panel)/members',
				label: t('Personas'),
				icon: Users,
				permission: 'membership:read'
			},
			{
				route: '/(panel)/organization',
				label: t('Organización'),
				icon: Building2,
				permission: 'tenant:update',
				platform: true
			}
		]
	}
];

export function visibleGroups(
	can: (permission: Permission) => boolean,
	platformAdmin: boolean
): NavGroup[] {
	return groups()
		.map((group) => ({
			...group,
			items: group.items.filter(
				({ permission, platform }) => !permission || can(permission) || (platform && platformAdmin)
			)
		}))
		.filter(({ items }) => items.length > 0);
}

export function isCurrent(href: string, path: string): boolean {
	return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
}
