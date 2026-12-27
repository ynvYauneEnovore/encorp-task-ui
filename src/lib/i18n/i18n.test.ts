import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from './en';
import { day, language, t } from './index.svelte';

const src = join(import.meta.dirname, '../..');
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
	.filter((file) => /\.(svelte|ts)$/.test(file) && !/\.test\.ts$|schema\.d\.ts$|en\.ts$/.test(file))
	.map((file) => readFileSync(join(src, file), 'utf8'))
	.join('\n');

describe('textos', () => {
	it('cada texto del panel tiene su traducción', () => {
		const used = [...sources.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)+)'/g)].map((match) => match[1]);
		expect(used.length).toBeGreaterThan(10);
		expect(used.filter((text) => !(text in en))).toEqual([]);
	});

	it('no quedan traducciones sin uso', () => {
		expect(Object.keys(en).filter((text) => !sources.includes(`'${text}'`))).toEqual([]);
	});

	it('reemplaza los valores en cada idioma', () => {
		expect(t('Hola, {name}', { name: 'Ana' })).toBe('Hola, Ana');
		language.locale = 'en';
		expect(t('Hola, {name}', { name: 'Ana' })).toBe('Hello, Ana');
		language.locale = 'es';
	});

	it('no corre el día por la zona horaria', () => {
		expect(day('2026-01-31')).toContain('31');
	});
});
