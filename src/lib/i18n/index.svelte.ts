import { recall, remember } from '../storage';
import { en } from './en';

export type Locale = 'es' | 'en';

const KEY = 'worker-locale';

class Language {
	locale = $state<Locale>(recall(KEY) === 'en' ? 'en' : 'es');

	choose(locale: Locale) {
		this.locale = locale;
		document.documentElement.lang = locale;
		remember(KEY, locale);
	}
}

export const language = new Language();

/** El texto en español es la clave; `{nombre}` se reemplaza con su valor. */
export function t(text: string, values: Record<string, string | number> = {}): string {
	const base = language.locale === 'en' ? (en[text] ?? text) : text;
	return base.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Una fecha sin hora (`2026-01-31`) es ese día en cualquier zona horaria. */
export function day(date: string): string {
	// Solo se usa para dar formato; no guarda estado.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	return new Date(`${date.slice(0, 10)}T00:00`).toLocaleDateString(
		language.locale === 'en' ? 'en-US' : 'es-BO',
		{ day: 'numeric', month: 'short', year: 'numeric' }
	);
}

/** Fecha y hora de algo que pasó, en la zona de quien mira. */
export function moment(date: string): string {
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	return new Date(date).toLocaleString(language.locale === 'en' ? 'en-US' : 'es-BO', {
		dateStyle: 'medium',
		timeStyle: 'short'
	});
}
