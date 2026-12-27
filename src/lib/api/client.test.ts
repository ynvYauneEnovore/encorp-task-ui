import { describe, expect, it, vi } from 'vitest';
import { ApiError, api, body, connect } from './client';

function answer(status: number, content: unknown) {
	const fetcher = vi.fn((request: Request) => {
		void request;
		return Promise.resolve(Response.json(content, { status }));
	});
	connect(
		'http://api.test',
		{ token: () => Promise.resolve('vigente'), tenant: () => 'org-1' },
		fetcher as unknown as typeof fetch
	);
	return fetcher;
}

describe('cliente de la API', () => {
	it('envía el token y la organización', async () => {
		const fetcher = answer(200, { data: { all: 3, mine: 1, overdue: 0 } });
		const { data } = await body(api.GET('/v1/tasks/counts'));
		const { headers, url } = fetcher.mock.calls[0][0];
		expect(data.all).toBe(3);
		expect(url).toBe('http://api.test/v1/tasks/counts');
		expect(headers.get('Authorization')).toBe('Bearer vigente');
		expect(headers.get('X-Tenant-Id')).toBe('org-1');
	});

	it('convierte el error de la API en uno con código', async () => {
		answer(403, {
			status: 403,
			title: 'Forbidden',
			code: 'permission_denied',
			detail: 'Sin permiso.'
		});
		const failure = await body(api.GET('/v1/me')).catch((error: unknown) => error);
		expect(failure).toBeInstanceOf(ApiError);
		expect(failure).toMatchObject({
			status: 403,
			code: 'permission_denied',
			message: 'Sin permiso.'
		});
	});

	it('no se rompe si el error no trae JSON', async () => {
		connect('http://api.test', { token: () => Promise.resolve('t'), tenant: () => null }, () =>
			Promise.resolve(new Response('<html>', { status: 502 }))
		);
		await expect(body(api.GET('/v1/me'))).rejects.toMatchObject({ status: 502, code: 'unknown' });
	});
});
