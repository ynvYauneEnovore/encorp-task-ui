import { expect, it } from 'vitest';
import { insertMention, mentionAt, mentioned } from './mentions';

it.each([
	['Hola @an', 'an'],
	['@', ''],
	['correo@casa', null],
	['@ana listo', null]
])('reconoce la mención en «%s»', (text, expected) => {
	expect(mentionAt(text, text.length)).toBe(expected);
});

it('completa el nombre sin tocar lo que sigue', () => {
	expect(insertMention('Hola @an, mira', 8, 'Ana Rojas')).toEqual({
		text: 'Hola @Ana Rojas , mira',
		caret: 16
	});
});

it('avisa una vez y solo a quienes siguen en el texto', () => {
	const ana = { id: '1', name: 'Ana' };
	const luis = { id: '2', name: 'Luis' };
	expect(mentioned('@Ana y otra vez @Ana', [ana, luis, ana])).toEqual(['1']);
});
