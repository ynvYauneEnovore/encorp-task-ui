import { expect, it } from 'vitest';
import { isCurrent, visibleGroups } from './navigation';

const routes = (granted: string[], platformAdmin = false) =>
	visibleGroups((permission) => granted.includes(permission), platformAdmin).flatMap(({ items }) =>
		items.map(({ route }) => route)
	);

it('muestra solo lo que permite el rol', () => {
	expect(routes([])).toEqual(['/(panel)']);
	expect(routes(['membership:read'])).toEqual(['/(panel)', '/(panel)/members']);
});

it('deja administrar organizaciones a quien no pertenece a ninguna', () => {
	expect(routes([], true)).toEqual(['/(panel)', '/(panel)/organization']);
});

it('marca la sección abierta sin confundirla con otra que empieza igual', () => {
	expect(isCurrent('/tasks', '/tasks/12')).toBe(true);
	expect(isCurrent('/tasks', '/tasks-old')).toBe(false);
	expect(isCurrent('/', '/tasks')).toBe(false);
});
