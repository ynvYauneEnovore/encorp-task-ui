<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { X } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Task } from '#lib/tasks.ts';
	import TaskRow from './TaskRow.svelte';

	interface Props {
		taskId: string;
		dependencies: Schemas['Dependencies'];
		editable: boolean;
	}

	let { taskId, dependencies, editable }: Props = $props();

	let query = $state('');
	let found = $state.raw<Task[] | null>(null);
	const action = new Action();
	const path = '/v1/tasks/{id}/dependencies/{blocker_id}';

	async function search(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const filters = { q: query.trim(), limit: 10 };
			const { data } = await body(api.GET('/v1/tasks', { params: { query: filters } }));
			const linked = [taskId, ...dependencies.blocked_by.map(({ id }) => id)];
			found = data.filter(({ id }) => !linked.includes(id));
		});
	}

	const add = (blocker_id: string) =>
		action.run(async () => {
			await body(api.PUT(path, { params: { path: { id: taskId, blocker_id } } }));
			query = '';
			found = null;
			await invalidateAll();
		});

	const remove = (blocker_id: string) =>
		action.run(async () => {
			await body(api.DELETE(path, { params: { path: { id: taskId, blocker_id } } }));
			await invalidateAll();
		});
</script>

{#if editable || dependencies.blocked_by.length > 0 || dependencies.blocking.length > 0}
	<section>
		<h2 class="section-title">{t('Espera a')}</h2>
		<ul>
			{#each dependencies.blocked_by as blocker (blocker.id)}
				<TaskRow task={blocker}>
					{#if editable}
						<button
							class="btn btn-ghost btn-icon"
							aria-label={t('Dejar de esperar a {task}', { task: blocker.reference })}
							disabled={action.running}
							onclick={() => remove(blocker.id)}
						>
							<X size={15} />
						</button>
					{/if}
				</TaskRow>
			{/each}
		</ul>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		{#if editable}
			<form role="search" onsubmit={search}>
				<input
					class="input"
					type="search"
					aria-label={t('Buscar la tarea que debe terminar antes')}
					placeholder={t('Buscar la tarea que debe terminar antes')}
					bind:value={query}
					required
				/>
				<button class="btn btn-secondary" disabled={action.running}>{t('Buscar')}</button>
			</form>
			{#if found}
				<ul class="found">
					{#each found as task (task.id)}
						<li>
							<button disabled={action.running} onclick={() => add(task.id)}>
								<span class="mono text-muted">{task.reference}</span>{task.title}
							</button>
						</li>
					{:else}
						<li class="text-muted">{t('No se encontró ninguna tarea.')}</li>
					{/each}
				</ul>
			{/if}
		{/if}
		{#if dependencies.blocking.length > 0}
			<h2 class="section-title">{t('La esperan')}</h2>
			<ul>
				{#each dependencies.blocking as blocked (blocked.id)}<TaskRow task={blocked} />{/each}
			</ul>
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

	.found {
		border: 1px solid var(--border-dim);
		border-radius: var(--radius-md);
		list-style: none;
		font-size: 0.8125rem;
		overflow: hidden;
	}

	.found button,
	.found .text-muted:not(span) {
		display: flex;
		gap: var(--space-3);
		width: 100%;
		padding: var(--space-2) var(--space-3);
	}

	.found button {
		border: 0;
		background: none;
		text-align: left;
		cursor: pointer;
	}

	.found button:hover {
		background: var(--bg-surface-hover);
	}
</style>
