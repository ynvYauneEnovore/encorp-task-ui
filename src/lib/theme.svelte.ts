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

	toggle() {
		this.#paint(this.current === 'dark' ? 'light' : 'dark');
		remember(KEY, this.current);
	}
}

export const theme = new ThemeStore();
