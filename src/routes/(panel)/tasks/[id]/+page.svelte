<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import Subtasks from '#lib/ui/Subtasks.svelte';
	import TaskComments from '#lib/ui/TaskComments.svelte';
	import TaskCommits from '#lib/ui/TaskCommits.svelte';
	import TaskDependencies from '#lib/ui/TaskDependencies.svelte';
	import TaskFields from '#lib/ui/TaskFields.svelte';
	import TaskFiles from '#lib/ui/TaskFiles.svelte';
	import TaskHistory from '#lib/ui/TaskHistory.svelte';
	import TaskPresence from '#lib/ui/TaskPresence.svelte';
	import TaskText from '#lib/ui/TaskText.svelte';
	import TaskTime from '#lib/ui/TaskTime.svelte';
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
		{#if data.parentTask}
			<a href={resolve('/(panel)/tasks/[id]', { id: data.parentTask.id })}>
				{data.parentTask.reference}
				{data.parentTask.title}
			</a>
		{/if}
		<span class="mono text-muted">{task.reference}</span>
		<TaskPresence taskId={task.id} />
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
				{#if !task.parent_task_id}<Subtasks {task} subtasks={data.subtasks} />{/if}
				<TaskDependencies taskId={task.id} dependencies={data.dependencies} {editable} />
				<TaskFiles taskId={task.id} files={data.files} {editable} />
				<TaskCommits commits={data.commits} />
				<hr />
				<TaskComments taskId={task.id} comments={data.comments} people={data.people} />
				<hr />
				<TaskHistory events={data.history} />
			{/key}
		</div>
		<div class="side">
			<TaskFields
				{task}
				people={data.people}
				milestones={data.milestones}
				disabled={!editable || action.running}
				onchange={change}
			/>
			<TaskTime taskId={task.id} time={data.time} {editable} />
		</div>
	</div>
</div>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	header a:hover {
		text-decoration: underline;
	}

	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 280px;
		align-items: start;
		gap: var(--space-5);
	}

	.side {
		display: flex;
		flex-direction: column;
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
