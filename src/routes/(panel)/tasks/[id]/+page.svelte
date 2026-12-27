<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import TaskComments from '#lib/ui/TaskComments.svelte';
	import TaskFields from '#lib/ui/TaskFields.svelte';
	import TaskHistory from '#lib/ui/TaskHistory.svelte';
	import TaskText from '#lib/ui/TaskText.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const action = new Action();
	const task = $derived(data.task);
	const editable = $derived(session.can('task:update'));

	async function save(change: Schemas['TaskPatch']) {
		await body(api.PATCH('/v1/tasks/{id}', { params: { path: { id: task.id } }, body: change }));
		await invalidateAll();
	}

	/** Si falla, volver a leer devuelve cada campo a su valor real. */
	const change = async (patch: Schemas['TaskPatch']) => {
		if (!(await action.run(() => save(patch)))) await invalidateAll();
	};

	function remove() {
		if (!confirm(t('¿Eliminar {name}?', { name: task.reference }))) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/tasks/{id}', { params: { path: { id: task.id } } }));
			await goto(resolve('/(panel)/tasks'));
		});
	}
</script>

<svelte:head><title>{task.reference} {task.title} · WORKER</title></svelte:head>

<div class="page">
	<header>
		<a href={resolve(`/(panel)/tasks?project_id=${task.project_id}`)}>{task.project_name}</a>
		<span class="mono text-muted">{task.reference}</span>
		{#if session.can('task:delete')}
			<button class="btn btn-ghost btn-sm" disabled={action.running} onclick={remove}>
				{t('Eliminar')}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}

	<div class="columns">
		<div class="card card-body content">
			{#key task.id}
				<TaskText {task} {editable} {save} />
				<hr />
				<TaskComments taskId={task.id} comments={data.comments} />
				<hr />
				<TaskHistory events={data.history} />
			{/key}
		</div>
		<TaskFields
			{task}
			people={data.people}
			milestones={data.milestones}
			disabled={!editable || action.running}
			onchange={change}
		/>
	</div>
</div>

<style>
	header {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	header a:hover {
		text-decoration: underline;
	}

	header button {
		margin-left: auto;
	}

	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 280px;
		align-items: start;
		gap: var(--space-5);
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	hr {
		border: 0;
		border-top: 1px solid var(--border-dim);
	}

	@media (max-width: 1000px) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
