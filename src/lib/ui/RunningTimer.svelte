<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Square } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { duration } from '#lib/format.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import { timer } from '#lib/timer.svelte.ts';

	const action = new Action();
	let now = $state(Date.now());

	const running = $derived(timer.session);
	const minutes = $derived(
		running ? Math.max(0, Math.floor((now - Date.parse(running.start_time)) / 60_000)) : 0
	);

	onMount(() => {
		void action.run(() => timer.refresh());
		const clock = setInterval(() => (now = Date.now()), 10_000);
		return () => clearInterval(clock);
	});

	/** La tarea puede ser de otra organización. */
	async function open({ tenant_id, task_id }: { tenant_id: string; task_id: string }) {
		if (tenant_id !== session.tenantId) session.choose(tenant_id);
		await goto(resolve('/(panel)/tasks/[id]', { id: task_id }));
	}

	const stop = () =>
		action.run(async () => {
			await timer.stop();
			await invalidateAll();
		});
</script>

{#if running}
	<div class="timer">
		<button class="task" title={running.task_title} onclick={() => open(running)}>
			<span class="mono">{running.task_reference}</span>
			<span>{duration(minutes)}</span>
		</button>
		<button
			class="btn btn-ghost btn-icon"
			title={t('Detener')}
			aria-label={t('Detener')}
			disabled={action.running}
			onclick={stop}
		>
			<Square size={14} fill="currentColor" />
		</button>
	</div>
{/if}

<style>
	.timer {
		display: flex;
		align-items: center;
		height: 36px;
		border-radius: var(--radius-md);
		background: var(--accent-soft);
		color: var(--accent-fg);
	}

	.task {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		height: 100%;
		padding-left: var(--space-3);
		border: 0;
		background: none;
		font-size: 0.8125rem;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
	}

	@media (max-width: 480px) {
		.task .mono {
			display: none;
		}
	}
</style>
