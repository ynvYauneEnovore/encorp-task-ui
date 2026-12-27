import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

/** El verbo de una escritura según su método. */
export function action(method: string): string {
	switch (method) {
		case 'POST':
			return t('Creó');
		case 'DELETE':
			return t('Eliminó');
		default:
			return t('Cambió');
	}
}

/** Nombres de lo que se escribe; lo que falte se muestra como lo llama la API. */
const entities = (): Record<string, string> => ({
	members: t('Personas'),
	milestones: t('Hitos'),
	projects: t('Proyectos'),
	'projects.import': t('Importación de tareas'),
	'projects.members': t('Equipo del proyecto'),
	'projects.milestones': t('Hitos'),
	'projects.repositories': t('Repositorios'),
	'projects.sync': t('Repositorios'),
	'projects.templates': t('Plantillas'),
	repositories: t('Repositorios'),
	tasks: t('Tareas'),
	'tasks.attachments': t('Archivos'),
	'tasks.comments': t('Comentarios'),
	'tasks.dependencies': t('Dependencias'),
	'tasks.work-sessions': t('Tiempo trabajado'),
	templates: t('Plantillas'),
	'templates.run': t('Tareas'),
	tenant: t('Organización'),
	tenants: t('Organización'),
	'web.authors': t('Autores'),
	'web.comments': t('Comentarios del blog'),
	'web.cover': t('Portada de artículo'),
	'web.messages': t('Mensajes de la web'),
	'web.order': t('Testimonios'),
	'web.photo': t('Testimonios'),
	'web.posts': t('Artículos'),
	'web.reply': t('Respuestas de la web'),
	'web.taxonomies': t('Categorías y etiquetas'),
	'web.testimonials': t('Testimonios')
});

export const entity = (name: string) => entities()[name] ?? name;

export const succeeded = ({ status_code }: Schemas['AuditEntry']) => status_code < 400;
