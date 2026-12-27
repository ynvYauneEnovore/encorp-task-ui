import { expect, it } from 'vitest';
import { suggestKey } from './projects';

it.each([
	['Tienda en línea', 'TEL'],
	['Portal', 'PORT'],
	['Ñandú', 'NAND'],
	['2026 Campaña', 'CAMP'],
	['', '']
])('sugiere una clave válida para «%s»', (name, key) => {
	expect(suggestKey(name)).toBe(key);
});
