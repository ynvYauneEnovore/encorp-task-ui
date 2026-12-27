<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import { statuses, type Task } from '#lib/tasks.ts';

	let { task, children }: { task: Task; children?: Snippet } = $props();
</script>

<li>
	<span class="mono text-muted">{task.reference}</span>
	<a
		class={{ done: task.status === 'DONE' }}
		href={resolve('/(panel)/tasks/[id]', { id: task.id })}
	>
		{task.title}
	</a>
	<span class="badge {statuses[task.status].tone}">{statuses[task.status].label}</span>
	{@render children?.()}
</li>

<style>
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-3);
		min-height: 40px;
		padding: var(--space-1) 0;
		font-size: 0.8125rem;
		list-style: none;
	}

	li + :global(li) {
		border-top: 1px solid var(--border-dim);
	}

	a {
		flex: 1 1 160px;
		min-width: 0;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	a:hover {
		text-decoration: underline;
	}

	.done {
		color: var(--text-muted);
	}
</style>
