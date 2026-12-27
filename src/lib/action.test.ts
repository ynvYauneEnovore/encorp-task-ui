import { expect, it, vi } from 'vitest';
import { Action } from './action.svelte';

it('no repite un envío que sigue en curso', async () => {
	const action = new Action();
	let finish = () => {};
	const work = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
	const first = action.run(work);
	expect(await action.run(work)).toBe(false);
	finish();
	expect(await first).toBe(true);
	expect(work).toHaveBeenCalledOnce();
});

it('guarda el error y lo limpia al reintentar', async () => {
	const action = new Action();
	expect(await action.run(() => Promise.reject(new Error('Ya existe.')))).toBe(false);
	expect([action.failure, action.running]).toEqual(['Ya existe.', false]);
	await action.run(() => Promise.resolve());
	expect(action.failure).toBe('');
});
