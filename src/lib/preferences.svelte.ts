import { api, body, type Schemas } from './api/client';
import { language } from './i18n/index.svelte';
import { theme } from './theme.svelte';

type Partially<T> = { [K in keyof T]?: T[K] extends object ? Partially<T[K]> : T[K] };

/** Siguen a la persona en todos sus equipos. */
class PreferencesStore {
	#last: Promise<unknown> = Promise.resolve();
	current = $state.raw<Schemas['Preferences'] | null>(null);

	async load() {
		this.#adopt((await body(api.GET('/v1/me/preferences'))).data);
	}

	/** La API combina lo enviado con lo guardado, también dentro de `sounds`. */
	save(change: Partially<Schemas['Preferences']>): Promise<void> {
		const send = async () => {
			const patch = change as Schemas['Preferences'];
			this.#adopt((await body(api.PATCH('/v1/me/preferences', { body: patch }))).data);
		};
		// De a uno: dos cambios seguidos no deben pisarse.
		const turn = this.#last.then(send);
		this.#last = turn.catch(() => {});
		return turn;
	}

	#adopt(preferences: Schemas['Preferences']) {
		this.current = preferences;
		if (language.locale !== preferences.locale) language.choose(preferences.locale);
		theme.choose(preferences.theme);
	}
}

export const preferences = new PreferencesStore();
