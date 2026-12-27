import type { KeycloakServerConfig } from 'keycloak-js';

export interface Config {
	api: string;
	keycloak: KeycloakServerConfig;
}

/** Se lee al abrir, no al compilar: la misma imagen sirve para cualquier servidor. */
export async function loadConfig(): Promise<Config> {
	const response = await fetch('/config.json', { cache: 'no-cache' });
	if (!response.ok) throw new Error(`config.json: HTTP ${response.status}`);
	return (await response.json()) as Config;
}
