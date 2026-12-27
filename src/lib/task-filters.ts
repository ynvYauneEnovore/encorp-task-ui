import type { operations } from './api/schema';

export type TaskQuery = NonNullable<operations['get_v1_tasks']['parameters']['query']>;

/** Filtros que viven en la dirección, para compartirlos o volver con «atrás». */
export const filterNames = ['project_id', 'priority', 'scope', 'q'] as const;

export type FilterName = (typeof filterNames)[number] | 'status' | 'view';

export function readFilters(params: URLSearchParams): TaskQuery {
	return Object.fromEntries(
		filterNames.flatMap((name) => {
			const value = params.get(name);
			return value ? [[name, value]] : [];
		})
	);
}

/** Cambiar un filtro vuelve a la primera página; un valor vacío lo quita. */
export function changeFilters(
	params: { toString(): string },
	changes: Partial<Record<FilterName, string>>
): string {
	const next = new URLSearchParams(params.toString());
	next.delete('page');
	for (const [name, value] of Object.entries(changes)) {
		if (value) next.set(name, value);
		else next.delete(name);
	}
	return next.toString();
}

/** Un día pasado en la zona de quien mira. La API usa el mismo criterio de «vencida»: sin terminar. */
export function isOverdue(
	task: { due_date?: string | null; status: string },
	now = new Date()
): boolean {
	if (!task.due_date || task.status === 'DONE') return false;
	const pad = (value: number) => String(value).padStart(2, '0');
	const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	return task.due_date < today;
}
