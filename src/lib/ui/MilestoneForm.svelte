<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Dialog from './Dialog.svelte';

	interface Props {
		projectId: string;
		/** Sin él, crea uno nuevo. */
		milestone?: Schemas['Milestone'];
		onclose: () => void;
	}

	let { projectId, milestone, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	const initial = milestone;
	let name = $state(initial?.name ?? '');
	let description = $state(initial?.description ?? '');
	let start = $state(initial?.start_date ?? '');
	let due = $state(initial?.due_date ?? '');
	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const content = {
			name,
			description: description || null,
			start_date: start || null,
			due_date: due || null
		};
		const saved = await action.run(async () => {
			if (initial) {
				const params = { path: { id: initial.id } };
				await body(api.PATCH('/v1/milestones/{id}', { params, body: content }));
			} else {
				const params = { path: { id: projectId } };
				await body(api.POST('/v1/projects/{id}/milestones', { params, body: content }));
			}
			await invalidateAll();
		});
		if (saved) onclose();
	}
</script>

<Dialog title={initial ? t('Editar hito') : t('Crear hito')} {onclose}>
	<form class="form" onsubmit={save}>
		<label class="field">
			<span class="field-label">{t('Nombre')}</span>
			<input class="input" bind:value={name} required maxlength="150" />
		</label>
		<label class="field">
			<span class="field-label">{t('Descripción')}</span>
			<textarea class="textarea" bind:value={description} rows="3"></textarea>
		</label>
		<div class="form-grid">
			<label class="field">
				<span class="field-label">{t('Empieza')}</span>
				<input class="input" type="date" bind:value={start} max={due || undefined} />
			</label>
			<label class="field">
				<span class="field-label">{t('Vence')}</span>
				<input class="input" type="date" bind:value={due} min={start || undefined} />
			</label>
		</div>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>
