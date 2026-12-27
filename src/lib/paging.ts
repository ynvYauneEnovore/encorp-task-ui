/** Página pedida en la dirección; un valor inválido es la primera. */
export function pageOf(url: URL): number {
	const page = Number(url.searchParams.get('page'));
	return Number.isInteger(page) && page > 0 ? page : 1;
}
