import type { Schemas } from './api/client';

export type AiDay = Schemas['AiDay'];

const DAY = 24 * 60 * 60 * 1000;

/** Los últimos 30 días completos: la API solo entrega los que tuvieron consultas. */
export function lastDays(usage: AiDay[], today: string): AiDay[] {
	const found = new Map(usage.map((entry) => [entry.day, entry]));
	const end = Date.parse(`${today}T00:00Z`);
	return Array.from({ length: 30 }, (_, index) => {
		const day = new Date(end - (29 - index) * DAY).toISOString().slice(0, 10);
		return found.get(day) ?? { day, calls: 0, errors: 0, prompt_tokens: 0, output_tokens: 0 };
	});
}
