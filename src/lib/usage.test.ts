import { expect, it } from 'vitest';
import { labelsOf } from './tasks';
import { lines } from './recurrence';
import { lastDays } from './usage';

it('completa los días sin consultas', () => {
	const entry = { day: '2026-03-01', calls: 4, errors: 1, prompt_tokens: 10, output_tokens: 5 };
	const days = lastDays([entry], '2026-03-02');
	expect(days).toHaveLength(30);
	expect(days[0].day).toBe('2026-02-01');
	expect(days[28]).toEqual(entry);
	expect(days[29]).toMatchObject({ day: '2026-03-02', calls: 0 });
});

it('separa listas escritas a mano', () => {
	expect(lines(' Uno \n\n Dos')).toEqual(['Uno', 'Dos']);
	expect(labelsOf('web, , urgente ')).toEqual(['web', 'urgente']);
});
