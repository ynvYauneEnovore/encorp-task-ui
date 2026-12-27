import { expect, it } from 'vitest';
import { followSlug, fromField, slugify, toField } from './posts';

it.each([
	['¿Qué hay de nuevo?', 'que-hay-de-nuevo'],
	['  Año 2026 -- ¡listo! ', 'ano-2026-listo'],
	['***', '']
])('«%s» → «%s»', (text, slug) => {
	expect(slugify(text)).toBe(slug);
});

it('no termina en guion al recortar', () => {
	expect(slugify(`${'a'.repeat(79)} b`)).toBe('a'.repeat(79));
});

it('sigue al título hasta que alguien lo cambia', () => {
	expect(followSlug('hola', 'Hola', 'Hola mundo')).toBe('hola-mundo');
	expect(followSlug('mi-enlace', 'Hola', 'Hola mundo')).toBe('mi-enlace');
});

it('la fecha vuelve igual después de pasar por el campo', () => {
	const date = '2026-05-10T14:30:00.000Z';
	expect(fromField(toField(date))).toBe(date);
	expect([toField(null), fromField('')]).toEqual(['', null]);
});
