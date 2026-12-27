import { expect, it } from 'vitest';
import { deed } from './activity';
import { action, entity, succeeded } from './audit';

const base = { id: '1', project_id: 'p', title: 'Algo', created_at: '2026-01-01T00:00:00Z' };

it('cuenta qué hizo cada persona', () => {
	expect(deed({ ...base, kind: 'task_moved', status: 'TODO' })).toBe('movió una tarea a Por hacer');
	expect(deed({ ...base, kind: 'commit', repository: 'org/web' })).toBe(
		'subió un commit a org/web'
	);
});

it('muestra tal cual un estado que ya no existe', () => {
	expect(deed({ ...base, kind: 'task_moved', status: 'REVIEW' })).toBe('movió una tarea a REVIEW');
});

it('nombra las escrituras de la auditoría', () => {
	expect([action('POST'), action('PUT'), action('DELETE')]).toEqual(['Creó', 'Cambió', 'Eliminó']);
	expect(entity('tasks.comments')).toBe('Comentarios');
	expect(entity('algo.nuevo')).toBe('algo.nuevo');
	const entry = { id: '1', method: 'POST', entity: 'tasks', path: '/', created_at: '' };
	expect(succeeded({ ...entry, status_code: 403 })).toBe(false);
});
