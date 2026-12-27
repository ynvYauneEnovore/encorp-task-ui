import type Keycloak from 'keycloak-js';
import { api, body, connect, type Schemas } from './api/client';
import { loadConfig } from './config';
import { recall, remember } from './storage';

export type Permission = Schemas['Permission'];
export type Membership = Schemas['MembershipSummary'];

const TENANT_KEY = 'worker-tenant';

class Session {
	#keycloak: Keycloak | null = null;
	#started: Promise<void> | null = null;

	me = $state.raw<Schemas['Me'] | null>(null);
	tenantId = $state<string | null>(null);

	membership = $derived<Membership | null>(
		this.me?.memberships.find((membership) => membership.tenant_id === this.tenantId) ?? null
	);

	/** Entra una sola vez, aunque varias pantallas la pidan. */
	start(): Promise<void> {
		this.#started ??= this.#signIn().catch((error: unknown) => {
			this.#started = null;
			throw error;
		});
		return this.#started;
	}

	async #signIn() {
		const [config, { default: Keycloak }] = await Promise.all([
			loadConfig(),
			import('keycloak-js')
		]);
		const keycloak = new Keycloak(config.keycloak);
		const signedIn = await keycloak.init({
			onLoad: 'login-required',
			pkceMethod: 'S256',
			checkLoginIframe: false
		});
		// Keycloak ya está llevando a su página de entrada.
		if (!signedIn) return new Promise<void>(() => {});
		this.#keycloak = keycloak;
		connect(config.api, { token: () => this.token(), tenant: () => this.tenantId });
		this.#adopt((await body(api.PUT('/v1/me'))).data);
	}

	/** Un token vigente; lo renueva si está por vencer. */
	async token(): Promise<string> {
		try {
			await this.#keycloak?.updateToken(30);
		} catch {
			await this.#keycloak?.login();
		}
		return this.#keycloak?.token ?? '';
	}

	#adopt(me: Schemas['Me']) {
		const known = (id: string | null) => me.memberships.some(({ tenant_id }) => tenant_id === id);
		const saved = this.tenantId ?? recall(TENANT_KEY);
		this.me = me;
		this.tenantId = known(saved) ? saved : (me.memberships[0]?.tenant_id ?? null);
	}

	/** Vuelve a leer organizaciones y permisos, por ejemplo al crear una organización. */
	async refresh() {
		this.#adopt((await body(api.GET('/v1/me'))).data);
	}

	/** Una organización ajena se ignora: puede venir de un enlace. */
	choose(tenantId: string) {
		if (!this.me?.memberships.some(({ tenant_id }) => tenant_id === tenantId)) return;
		this.tenantId = tenantId;
		remember(TENANT_KEY, tenantId);
	}

	can(permission: Permission): boolean {
		return this.membership?.permissions.includes(permission) ?? false;
	}

	/** Nombre, correo y clave se cambian en Keycloak. */
	async manageAccount() {
		await this.#keycloak?.accountManagement();
	}

	async signOut() {
		await this.#keycloak?.logout({ redirectUri: location.origin });
	}
}

export const session = new Session();
