<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { priorities, statuses, type Task } from '#lib/tasks.ts';
	import Avatar from './Avatar.svelte';
	import DueDate from './DueDate.svelte';

	let { tasks }: { tasks: Task[] } = $props();
</script>

<table class="table">
	<thead>
		<tr>
			<th>{t('Tarea')}</th>
			<th>{t('Estado')}</th>
			<th>{t('Prioridad')}</th>
			<th>{t('Responsable')}</th>
			<th>{t('Vence')}</th>
		</tr>
	</thead>
	<tbody>
		{#each tasks as task (task.id)}
			<tr>
				<td>
					<a href={resolve('/(panel)/tasks/[id]', { id: task.id })}>
						<span class="mono text-muted">{task.reference}</span>
						<span class="title">{task.title}</span>
					</a>
				</td>
				<td>
					<span class="badge {statuses[task.status].tone}">{statuses[task.status].label}</span>
				</td>
				<td>
					<span class="badge {priorities[task.priority].tone}">
						{priorities[task.priority].label}
					</span>
				</td>
				<td>
					{#if task.assignee_name}
						<span class="assignee">
							<Avatar name={task.assignee_name} src={task.assignee_avatar_url} size={24} />
							{task.assignee_name}
						</span>
					{/if}
				</td>
				<td><DueDate {task} /></td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	/* Toda la fila abre la tarea. */
	tr {
		position: relative;
	}

	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.title {
		display: block;
		font-weight: 500;
	}

	.assignee {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		white-space: nowrap;
	}
</style>
