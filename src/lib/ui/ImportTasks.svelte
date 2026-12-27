<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Download, FileSpreadsheet } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { download } from '#lib/download.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { upload } from '#lib/upload.ts';
	import Dialog from './Dialog.svelte';

	let { projectId, onclose }: { projectId: string; onclose: () => void } = $props();

	let file = $state.raw<File | null>(null);
	let review = $state.raw<Schemas['ImportResult'] | null>(null);
	const action = new Action();
	const done = $derived((review?.created ?? 0) > 0);

	/** Sin `commit`, la API solo dice qué pasaría. */
	const send = (commit: boolean) =>
		action.run(async () => {
			if (!file) return;
			const params = { path: { id: projectId }, query: { commit } };
			const result = await body(
				api.POST('/v1/projects/{id}/tasks/import', { params, ...upload(file) })
			);
			review = result.data;
			if (commit) await invalidateAll();
		});

	function choose(chosen: File) {
		file = chosen;
		review = null;
		return send(false);
	}

	const saveExample = () =>
		action.run(async () => {
			const example = await body(api.GET('/v1/tasks/import/template', { parseAs: 'blob' }));
			download(example, `${t('tareas')}.xlsx`);
		});
</script>

<Dialog title={t('Importar tareas')} {onclose}>
	<div class="form">
		{#if !review}
			<p class="text-secondary">
				{t('Sube un Excel o CSV de hasta 500 filas. Podrás revisarlo antes de crear las tareas.')}
			</p>
		{:else if done}
			<p class="alert alert-success" role="status">
				{t('Tareas creadas: {count}.', { count: review.created })}
			</p>
		{:else}
			<p role="status">
				{t('Listas para crear: {valid}. Con errores: {invalid}.', {
					valid: review.valid,
					invalid: review.invalid
				})}
			</p>
		{/if}
		{#if review && review.rows.length > 0}
			<ul>
				{#each review.rows as row (row.line)}
					<li>
						<span class="mono text-muted">{row.line}</span>
						<span>
							{row.title || t('Sin título')}
							{#each row.errors as error (error)}<small>{error}</small>{/each}
						</span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<div class="actions">
			{#if done}
				<button class="btn btn-primary" onclick={onclose}>{t('Listo')}</button>
			{:else}
				{#if review && review.valid > 0}
					<button class="btn btn-primary" disabled={action.running} onclick={() => send(true)}>
						{action.running ? t('Creando…') : t('Crear {count} tareas', { count: review.valid })}
					</button>
				{/if}
				<label class={['btn btn-secondary', action.running && 'busy']}>
					<FileSpreadsheet size={15} />{review ? t('Elegir otro archivo') : t('Elegir archivo')}
					<input
						class="sr-only"
						type="file"
						accept=".xlsx,.csv"
						disabled={action.running}
						onchange={({ currentTarget }) => {
							const chosen = currentTarget.files?.[0];
							currentTarget.value = '';
							if (chosen) void choose(chosen);
						}}
					/>
				</label>
				<button class="btn btn-ghost" disabled={action.running} onclick={saveExample}>
					<Download size={15} />{t('Descargar ejemplo')}
				</button>
			{/if}
		</div>
	</div>
</Dialog>

<style>
	ul {
		max-height: 40dvh;
		overflow-y: auto;
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		display: grid;
		grid-template-columns: 4ch 1fr;
		gap: var(--space-3);
		padding: var(--space-2) 0;
		overflow-wrap: anywhere;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	small {
		display: block;
		color: var(--danger);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	label {
		position: relative;
	}

	label:focus-within {
		box-shadow: 0 0 0 3px var(--accent-ring);
	}

	.busy {
		opacity: 0.55;
	}
</style>
