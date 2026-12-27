<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { changeFilters } from '#lib/task-filters.ts';
	import { priorities, statuses, type Task, type TaskStatus } from '#lib/tasks.ts';
	import Avatar from './Avatar.svelte';
	import DueDate from './DueDate.svelte';

	interface Props {
		columns: { status: TaskStatus; tasks: Schemas['Page_Task'] }[];
		/** Sin él, las tarjetas no se arrastran. */
		onmove?: (task: Task, status: TaskStatus) => void;
	}

	let { columns, onmove }: Props = $props();

	let dragged = $state.raw<Task | null>(null);
	let target = $state<TaskStatus | null>(null);

	function drop(event: DragEvent, status: TaskStatus) {
		event.preventDefault();
		if (dragged && dragged.status !== status) onmove?.(dragged, status);
		dragged = target = null;
	}
</script>

<div class="board">
	{#each columns as { status, tasks } (status)}
		<section
			class={{ target: target === status && dragged?.status !== status }}
			aria-label={statuses[status].label}
			ondragover={(event) => {
				if (!dragged) return;
				event.preventDefault();
				target = status;
			}}
			ondrop={(event) => drop(event, status)}
		>
			<h2>{statuses[status].label} <span class="text-muted">{tasks.meta.total}</span></h2>
			{#each tasks.data as task (task.id)}
				<a
					class={['task', dragged?.id === task.id && 'dragged']}
					href={resolve('/(panel)/tasks/[id]', { id: task.id })}
					draggable={onmove !== undefined}
					ondragstart={() => (dragged = task)}
					ondragend={() => (dragged = target = null)}
				>
					<span class="mono text-muted">{task.reference}</span>
					<span class="title">{task.title}</span>
					<span class="footer">
						<span class="badge {priorities[task.priority].tone}">
							{priorities[task.priority].label}
						</span>
						<DueDate {task} />
						{#if task.assignee_name}
							<span class="assignee" title={task.assignee_name}>
								<Avatar name={task.assignee_name} src={task.assignee_avatar_url} size={24} />
							</span>
						{/if}
					</span>
				</a>
			{/each}
			{#if tasks.meta.total > tasks.data.length}
				<a
					class="btn btn-ghost btn-sm"
					href={resolve(
						`/(panel)/tasks?${changeFilters(page.url.searchParams, { view: 'list', status })}`
					)}
				>
					{t('Ver {count} más', { count: tasks.meta.total - tasks.data.length })}
				</a>
			{/if}
		</section>
	{/each}
</div>

<style>
	.board {
		display: grid;
		grid-auto-columns: minmax(180px, 1fr);
		grid-auto-flow: column;
		gap: var(--space-3);
		padding-bottom: var(--space-3);
		overflow-x: auto;
		scroll-snap-type: x proximity;
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-height: 240px;
		padding: var(--space-3);
		border-radius: var(--radius-lg);
		background: var(--bg-surface-hover);
		scroll-snap-align: start;
	}

	section.target {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	h2 {
		padding: 0 var(--space-1) var(--space-1);
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.task {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3);
		border: 1px solid var(--border-dim);
		border-radius: var(--radius-md);
		background: var(--bg-surface);
	}

	.task:hover {
		border-color: var(--border-focus);
	}

	.dragged {
		opacity: 0.4;
	}

	.title {
		font-size: 0.8125rem;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		min-height: 24px;
	}

	.assignee {
		margin-left: auto;
	}

	@media (max-width: 768px) {
		.board {
			grid-auto-columns: 78vw;
		}
	}
</style>
