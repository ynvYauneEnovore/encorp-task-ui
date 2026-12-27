import { expect, it } from 'vitest';
import { excerpt, headline, type Notice } from './notices';

const notice = (change: Partial<Notice>): Notice => ({
	id: '1',
	type: 'MENTION',
	actor_name: 'Ana',
	created_at: '2026-01-01T00:00:00Z',
	...change
});

it('cuenta a qué estado pasó la tarea', () => {
	const moved = notice({ type: 'STATUS_CHANGED', meta: { to: 'TESTING' } });
	expect(headline(moved)).toBe('Ana movió tu tarea a En pruebas');
});

it('funciona sin nombre ni detalle', () => {
	const bare = notice({ actor_name: null, meta: null });
	expect(headline(bare)).toBe('Alguien te mencionó');
	expect(excerpt(bare)).toBe('');
	expect(excerpt(notice({ meta: { excerpt: 'Miren…' } }))).toBe('Miren…');
});
