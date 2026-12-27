import { recall, remember } from './storage';

export type Theme = 'light' | 'dark';

/** La misma clave que lee src/app.html. */
const KEY = 'worker-theme';

class ThemeStore {
	current = $state<Theme>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

	constructor() {
		matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ({ matches }) => {
			if (recall(KEY) === null) this.#paint(matches ? 'dark' : 'light');
		});
	}

	#paint(theme: Theme) {
		this.current = theme;
		document.documentElement.dataset.theme = theme;
	}

	/** `system` sigue el tema del equipo, también cuando cambia. */
	choose(theme: Theme | 'system') {
		if (theme === 'system') {
			remember(KEY, null);
			this.#paint(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
		} else {
			this.#paint(theme);
			remember(KEY, theme);
		}
	}
}

export const theme = new ThemeStore();
