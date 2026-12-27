/** Opciones de un envío con un archivo en el campo `file`, como lo pide la API. */
export function upload(file: File) {
	return {
		// Lo que se envía lo arma `bodySerializer`; esto solo cumple el tipo generado.
		body: { file: file.name },
		bodySerializer: () => {
			const form = new FormData();
			form.append('file', file);
			return form;
		}
	};
}
