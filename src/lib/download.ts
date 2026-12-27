/** Guarda un archivo que se pidió con el token; un enlace directo no lo enviaría. */
export function download(content: unknown, name: string) {
	const link = document.createElement('a');
	link.href = URL.createObjectURL(content as Blob);
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
