export interface Person {
	id: string;
	name: string;
}

/** Lo escrito tras la última `@`, justo antes del cursor. */
export function mentionAt(text: string, caret: number): string | null {
	return /(?:^|\s)@([^\s@]*)$/.exec(text.slice(0, caret))?.[1] ?? null;
}

/** Cambia `@an` por `@Ana Rojas `; entrega el texto y dónde queda el cursor. */
export function insertMention(text: string, caret: number, name: string) {
	const start = text.slice(0, caret).lastIndexOf('@');
	const before = `${text.slice(0, start)}@${name} `;
	return { text: before + text.slice(caret), caret: before.length };
}

/** Quienes siguen nombrados al enviar: pudo borrarse alguna mención. */
export function mentioned(text: string, chosen: Person[]): string[] {
	const ids = chosen.filter(({ name }) => text.includes(`@${name}`)).map(({ id }) => id);
	return [...new Set(ids)];
}
