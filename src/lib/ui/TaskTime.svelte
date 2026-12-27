<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Play, Square } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import type { Schemas } from '#lib/api/client.ts';
	import { duration } from '#lib/format.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { timer } from '#lib/timer.svelte.ts';

	let { taskId, time, editable }: { taskId: string; time: Schemas['TaskTime']; editable: boolean } =
		$props();

	const action = new Action();
	const running = $derived(timer.session?.task_id === taskId);

	const toggle = () =>
		action.run(async () => {
			await (running ? timer.stop() : timer.start(taskId));
			await invalidateAll();
		});
</script>

<section class="card card-body">
	<header>
		<div>
			<h2 class="field-label">{t('Tiempo trabajado')}</h2>
			<strong>{duration(time.total_minutes)}</strong>
		</div>
		{#if editable}
			<button class="btn btn-secondary btn-sm" disabled={action.running} onclick={toggle}>
				{#if running}<Square size={13} />{t('Detener')}{:else}<Play size={13} />{t('Empezar')}{/if}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#if time.items.length > 0}
		<details>
			<summary>{t('Ver sesiones')}</summary>
			<ul>
				{#each time.items as item (item.id)}
					<li>
						<span>{item.operator_name}</span>
						<span>{item.end_time ? duration(item.duration_minutes) : t('En marcha')}</span>
						<time datetime={item.start_time}>{moment(item.start_time)}</time>
					</li>
				{/each}
			</ul>
		</details>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
	}

	strong {
		font-size: 1.125rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	summary {
		font-size: 0.8125rem;
		color: var(--text-secondary);
		cursor: pointer;
	}

	ul {
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		display: grid;
		grid-template-columns: 1fr auto;
		padding: var(--space-2) 0;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	time {
		grid-column: 1 / -1;
		font-size: 0.75rem;
		color: var(--text-muted);
	}
</style>
