/** Un envío a la API: evita repetirlo mientras corre y guarda su error para mostrarlo. */
export class Action {
	running = $state(false);
	failure = $state('');

	/** Devuelve si terminó bien. */
	async run(work: () => Promise<unknown>): Promise<boolean> {
		if (this.running) return false;
		this.running = true;
		this.failure = '';
		try {
			await work();
			return true;
		} catch (error) {
			this.failure = error instanceof Error ? error.message : String(error);
			return false;
		} finally {
			this.running = false;
		}
	}
}
