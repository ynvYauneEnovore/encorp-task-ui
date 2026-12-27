import type { ClientInit, HandleClientError } from '@sveltejs/kit/hooks';
import { ApiError } from '#lib/api/client.ts';
import { t } from '#lib/i18n/index.svelte.ts';
import { session } from '#lib/session.svelte.ts';

/**
 * Keycloak vuelve con su código en la dirección. Entrar antes de que arranque el enrutador
 * permite quitarlo; si falla, el diseño del panel lo intenta de nuevo y muestra el error.
 */
export const init: ClientInit = () => session.start().catch(() => {});

export const handleError: HandleClientError = ({ error, kind }) => {
	if (error instanceof ApiError) {
		return { status: error.status, message: error.message, code: error.code };
	}
	if (kind === 'framework' && error.status === 404) return { message: t('Esta página no existe.') };
	console.error(error);
	return { message: t('No se pudo cargar. Revisa tu conexión e intenta de nuevo.') };
};
