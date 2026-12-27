import createClient, { type Middleware } from 'openapi-fetch';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];
export type Problem = Schemas['Problem'];

/** Error de la API según RFC 9457. `code` es estable; `message` ya viene listo para mostrar. */
export class ApiError extends Error {
	readonly status: number;
	readonly code: string;

	constructor(status: number, problem?: Partial<Problem>) {
		super(problem?.detail ?? `HTTP ${status}`);
		this.name = 'ApiError';
		this.status = status;
		this.code = problem?.code ?? 'unknown';
	}
}

interface Credentials {
	/** Entrega un token vigente; lo renueva si está por vencer. */
	token: () => Promise<string>;
	tenant: () => string | null;
}

let credentials: Credentials | null = null;

const authenticate: Middleware = {
	async onRequest({ request }) {
		if (!credentials) return;
		request.headers.set('Authorization', `Bearer ${await credentials.token()}`);
		const tenant = credentials.tenant();
		if (tenant) request.headers.set('X-Tenant-Id', tenant);
	},
	async onResponse({ response }) {
		if (response.ok) return;
		const problem = (await response.json().catch(() => undefined)) as Partial<Problem> | undefined;
		throw new ApiError(response.status, problem);
	}
};

export type Api = ReturnType<typeof createClient<paths>>;

export let api: Api;

let base = '';

/** Dirección completa de una foto. La API guarda las suyas sin el servidor. */
export const media = (path: string) => (path.startsWith('/') ? `${base}/v1${path}` : path);

export function connect(baseUrl: string, access: Credentials, fetcher?: typeof fetch) {
	base = baseUrl;
	credentials = access;
	api = createClient<paths>({ baseUrl, fetch: fetcher });
	api.use(authenticate);
}

/** Cuerpo de una respuesta correcta. Las fallidas ya lanzaron `ApiError`. */
export async function body<T>(request: Promise<{ data?: T }>): Promise<T> {
	const { data } = await request;
	return data as T;
}
