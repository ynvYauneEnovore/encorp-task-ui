<script lang="ts">
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import { isOverdue } from '#lib/task-filters.ts';
	import type { Task } from '#lib/tasks.ts';

	let { task }: { task: Task } = $props();

	const overdue = $derived(isOverdue(task));
</script>

{#if task.due_date}
	<span class={{ overdue }}>
		{overdue ? t('Venció el {date}', { date: day(task.due_date) }) : day(task.due_date)}
	</span>
{/if}

<style>
	span {
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.overdue {
		font-weight: 500;
		color: var(--danger);
	}
</style>
