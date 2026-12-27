import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type PostStatus = Schemas['PostStatus'];
export type WebLocale = Schemas['WebLocale'];

export const postStatuses = (): Record<PostStatus, { label: string; tone: string }> => ({
	draft: { label: t('Borrador'), tone: '' },
	scheduled: { label: t('Programado'), tone: 'badge-info' },
	published: { label: t('Publicado'), tone: 'badge-success' },
	archived: { label: t('Archivado'), tone: 'badge-warning' }
});

/** Los idiomas del sitio; el español es el de respaldo y siempre está. */
export const webLocales: Record<WebLocale, string> = {
	es: 'Español',
	en: 'English',
	pt: 'Português',
	fr: 'Français',
	de: 'Deutsch'
};

/** `¿Qué hay de nuevo?` → `que-hay-de-nuevo`, como lo pide la API. */
export const slugify = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, 80)
		.replace(/^-+|-+$/g, '');

/** El slug sigue al nombre mientras nadie lo haya cambiado a mano. */
export const followSlug = (slug: string, before: string, after: string) =>
	slug === slugify(before) ? slugify(after) : slug;

/** De la API a un campo `datetime-local`, en la hora de quien edita. */
export function toField(date: string | null | undefined): string {
	if (!date) return '';
	const moment = new Date(date);
	return new Date(moment.getTime() - moment.getTimezoneOffset() * 60_000)
		.toISOString()
		.slice(0, 16);
}

export const fromField = (value: string) => (value ? new Date(value).toISOString() : null);
