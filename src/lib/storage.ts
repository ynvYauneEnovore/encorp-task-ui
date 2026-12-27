/** `localStorage` puede estar bloqueado; perder una preferencia no debe romper el panel. */
export function recall(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

export function remember(key: string, value: string | null) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		// Sin almacenamiento, la preferencia dura hasta recargar.
	}
}
