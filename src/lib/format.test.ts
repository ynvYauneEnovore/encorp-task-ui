import { expect, it } from 'vitest';
import { duration, fileSize } from './format';

it.each([
	[0, '0 min'],
	[59, '59 min'],
	[60, '1 h'],
	[85, '1 h 25 min']
])('%i minutos → %s', (minutes, text) => {
	expect(duration(minutes)).toBe(text);
});

it.each([
	[0, '0,1 KB'],
	[1536, '1,5 KB'],
	[204800, '200 KB'],
	[10485760, '10 MB']
])('%i bytes → %s', (bytes, text) => {
	expect(fileSize(bytes)).toBe(text);
});
