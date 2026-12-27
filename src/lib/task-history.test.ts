import { expect, it } from 'vitest';
import { describe } from './task-history';

const event = { id: '1', created_at: '2026-01-01T00:00:00Z', type: 'FIELD' };

it('cuenta los cambios con palabras, no con códigos', () => {
	expect(describe({ ...event, field: 'status', old_value: 'TODO', new_value: 'IN_PROGRESS' })).toBe(
		'Estado: de Por hacer a En curso'
	);
	expect(
		describe({ ...event, field: 'assigned_membership_id', old_value: null, new_value: 'Ana' })
	).toBe('Responsable: de vacío a Ana');
	expect(describe({ ...event, field: 'description' })).toBe('Cambió la descripción');
	expect(describe({ ...event, type: 'DEPENDENCY_ADDED', new_value: 'WEB-3' })).toBe(
		'Ahora espera a WEB-3'
	);
});

it('muestra tal cual lo que todavía no conoce', () => {
	expect(describe({ ...event, type: 'NEW_KIND' })).toBe('NEW_KIND');
});
