import { describe, expect, it } from 'vitest';
import { changeFilters, isOverdue, readFilters } from './task-filters';

describe('filtros de tareas', () => {
	it('lee solo los conocidos y con valor', () => {
		const params = new URLSearchParams('q=web&priority=&scope=mine&otro=1&view=list');
		expect(readFilters(params)).toEqual({ q: 'web', scope: 'mine' });
	});

	it('al cambiar uno conserva el resto y vuelve a la primera página', () => {
		const params = new URLSearchParams('q=web&page=3&scope=mine');
		expect(changeFilters(params, { scope: '', priority: 'HIGH' })).toBe('q=web&priority=HIGH');
	});
});

describe('vencimiento', () => {
	const now = new Date(2026, 0, 10, 23, 30);

	it.each([
		['2026-01-09', 'TODO', true],
		['2026-01-10', 'TODO', false],
		['2026-01-09', 'DONE', false],
		[null, 'TODO', false]
	])('%s en %s → %s', (due_date, status, overdue) => {
		expect(isOverdue({ due_date, status }, now)).toBe(overdue);
	});
});
