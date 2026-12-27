<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import type { Task } from '#lib/tasks.ts';
	import TaskRow from './TaskRow.svelte';

	let { task, subtasks }: { task: Task; subtasks: Schemas['Page_Task'] } = $props();

	let title = $state('');
	const action = new Action();
	const done = $derived(subtasks.data.filter(({ status }) => status === 'DONE').length);

	async function add(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const subtask = { project_id: task.project_id, parent_task_id: task.id, title };
			await body(api.POST('/v1/tasks', { body: subtask }));
			title = '';
			await invalidateAll();
		});
	}
</script>

{#if subtasks.data.length > 0 || session.can('task:create')}
	<section>
		<h2 class="section-title">
			{t('Subtareas')}
			{#if subtasks.data.length > 0}<span class="count">{done}/{subtasks.data.length}</span>{/if}
		</h2>
		<ul>
			{#each subtasks.data as subtask (subtask.id)}<TaskRow task={subtask} />{/each}
		</ul>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		{#if session.can('task:create')}
			<form onsubmit={add}>
				<input
					class="input"
					aria-label={t('Nueva subtarea')}
					placeholder={t('Nueva subtarea')}
					bind:value={title}
					required
					maxlength="200"
				/>
				<button class="btn btn-secondary" disabled={action.running}>{t('Agregar')}</button>
			</form>
		{/if}
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	form {
		display: flex;
		gap: var(--space-2);
	}
</style>
