<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Project } from '#lib/projects.ts';
	import { priorities, type Priority } from '#lib/tasks.ts';
	import Dialog from './Dialog.svelte';

	interface Props {
		projects: Project[];
		/** Proyecto que ya estaba filtrado. */
		projectId?: string;
		onclose: () => void;
	}

	let { projects, projectId, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	let project_id = $state(projectId ?? projects[0]?.id ?? '');
	let title = $state('');
	let description = $state('');
	let priority = $state<Priority>('MEDIUM');
	let due = $state('');
	const action = new Action();

	async function create(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const task = {
				project_id,
				title,
				description: description || null,
				priority,
				due_date: due || null
			};
			const { data } = await body(api.POST('/v1/tasks', { body: task }));
			await goto(resolve('/(panel)/tasks/[id]', { id: data.id }));
		});
	}
</script>

<Dialog title={t('Crear tarea')} {onclose}>
	<form class="form" onsubmit={create}>
		<label class="field">
			<span class="field-label">{t('Proyecto')}</span>
			<select class="select" bind:value={project_id} required>
				{#each projects as { id, name } (id)}<option value={id}>{name}</option>{/each}
			</select>
		</label>
		<label class="field">
			<span class="field-label">{t('Título')}</span>
			<input class="input" bind:value={title} required maxlength="200" />
		</label>
		<label class="field">
			<span class="field-label">{t('Descripción')}</span>
			<textarea class="textarea" bind:value={description} rows="4"></textarea>
		</label>
		<div class="form-grid">
			<label class="field">
				<span class="field-label">{t('Prioridad')}</span>
				<select class="select" bind:value={priority}>
					{#each Object.entries(priorities) as [value, { label }] (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Vence')}</span>
				<input class="input" type="date" bind:value={due} />
			</label>
		</div>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Creando…') : t('Crear tarea')}
		</button>
	</form>
</Dialog>
