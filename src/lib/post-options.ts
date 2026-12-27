import { api, body } from './api/client';

/** Lo que se elige al escribir un artículo. */
export async function readPostOptions() {
	const terms = (kind: 'categories' | 'tags') =>
		body(api.GET('/v1/web/taxonomies/{kind}', { params: { path: { kind } } }));
	const [authors, categories, tags] = await Promise.all([
		body(api.GET('/v1/web/authors')),
		terms('categories'),
		terms('tags')
	]);
	return { authors: authors.data, categories: categories.data, tags: tags.data };
}

export type PostOptions = Awaited<ReturnType<typeof readPostOptions>>;
