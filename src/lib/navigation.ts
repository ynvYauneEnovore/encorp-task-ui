import {
	Activity,
	Building2,
	ChartColumn,
	FolderKanban,
	House,
	ListTodo,
	Mail,
	MessageSquare,
	Newspaper,
	Quote,
	ScrollText,
	Sparkles,
	Users
} from '@lucide/svelte';
import { t } from './i18n/index.svelte';
import type { Permission } from './session.svelte';

export interface NavItem {
	/** Ruta de SvelteKit; `resolve` la convierte en dirección. */
	route:
		| '/(panel)'
		| '/(panel)/projects'
		| '/(panel)/tasks'
		| '/(panel)/activity'
		| '/(panel)/reports'
		| '/(panel)/web/posts'
		| '/(panel)/web/messages'
		| '/(panel)/web/comments'
		| '/(panel)/web/testimonials'
		| '/(panel)/members'
		| '/(panel)/organization'
		| '/(panel)/audit'
		| '/(panel)/ai';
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
			},
			{
				route: '/(panel)/activity',
				label: t('Actividad'),
				icon: Activity,
				permission: 'project:read'
			},
			{
				route: '/(panel)/reports',
				label: t('Reportes'),
				icon: ChartColumn,
				permission: 'report:read'
			}
		]
	},
	{
		label: t('Sitio web'),
		items: [
			{
				route: '/(panel)/web/posts',
				label: t('Artículos'),
				icon: Newspaper,
				permission: 'web:read'
			},
			{
				route: '/(panel)/web/messages',
				label: t('Mensajes'),
				icon: Mail,
				permission: 'web:read'
			},
			{
				route: '/(panel)/web/comments',
				label: t('Comentarios'),
				icon: MessageSquare,
				permission: 'web:moderate'
			},
			{
				route: '/(panel)/web/testimonials',
				label: t('Testimonios'),
				icon: Quote,
				permission: 'web:read'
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
			},
			{
				route: '/(panel)/audit',
				label: t('Auditoría'),
				icon: ScrollText,
				permission: 'audit:read'
			},
			{
				route: '/(panel)/ai',
				label: t('Uso de IA'),
				icon: Sparkles,
				permission: 'audit:read'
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
