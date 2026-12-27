declare global {
	namespace App {
		interface Error {
			message: string;
			/** `code` de la API, si el error vino de ella. */
			code?: string;
		}
	}
}

export {};
