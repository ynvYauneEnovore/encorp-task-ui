<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import MilestoneForm from './MilestoneForm.svelte';
	import Notice from './Notice.svelte';

	type Milestone = Schemas['Milestone'];

	interface Props {
		projectId: string;
		milestones: Milestone[];
		editable: boolean;
	}

	let { projectId, milestones, editable }: Props = $props();

	let creating = $state(false);
	let editing = $state<Milestone | null>(null);
	const action = new Action();

	function toggle({ id, status }: Milestone) {
		return action.run(async () => {
			const change = { status: status === 'OPEN' ? 'CLOSED' : 'OPEN' } as const;
			await body(api.PATCH('/v1/milestones/{id}', { params: { path: { id } }, body: change }));
			await invalidateAll();
		});
	}

	function remove({ id, name }: Milestone) {
		if (!confirm(t('¿Eliminar el hito {name}? Sus tareas se conservan.', { name }))) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/milestones/{id}', { params: { path: { id } } }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{t('Hitos')}</h2>
		{#if editable}
			<button class="btn btn-secondary btn-sm" onclick={() => (creating = true)}>
				<Plus size={14} />{t('Crear hito')}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#each milestones as milestone (milestone.id)}
		<article>
			<div class="heading">
				<h3>{milestone.name}</h3>
				{#if milestone.status === 'CLOSED'}<span class="badge">{t('Cerrado')}</span>{/if}
				<span class="text-muted">
					{milestone.due_date
						? t('Vence el {date}', { date: day(milestone.due_date) })
						: t('Sin fecha')}
				</span>
			</div>
			{#if milestone.description}<p class="text-secondary">{milestone.description}</p>{/if}
			<div class="progress">
				<progress
					max={milestone.total_tasks || 1}
					value={milestone.done_tasks}
					aria-label={t('Avance')}
				></progress>
				<span class="text-muted">
					{t('{done} de {total} tareas', {
						done: milestone.done_tasks,
						total: milestone.total_tasks
					})}
				</span>
			</div>
			{#if editable}
				<div class="actions">
					<button class="btn btn-ghost btn-sm" onclick={() => (editing = milestone)}>
						{t('Editar')}
					</button>
					<button
						class="btn btn-ghost btn-sm"
						disabled={action.running}
						onclick={() => toggle(milestone)}
					>
						{milestone.status === 'OPEN' ? t('Cerrar') : t('Reabrir')}
					</button>
					<button
						class="btn btn-ghost btn-sm"
						disabled={action.running}
						onclick={() => remove(milestone)}
					>
						{t('Eliminar')}
					</button>
				</div>
			{/if}
		</article>
	{:else}
		<Notice text={t('Un hito agrupa tareas que deben terminar juntas.')} />
	{/each}
</section>

{#if creating}<MilestoneForm {projectId} onclose={() => (creating = false)} />{/if}
{#if editing}
	<MilestoneForm {projectId} milestone={editing} onclose={() => (editing = null)} />
{/if}

<style>
	article {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-4) var(--space-5);
		font-size: 0.8125rem;
	}

	article + article {
		border-top: 1px solid var(--border-dim);
	}

	.heading,
	.progress {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	h3 {
		font-size: 0.875rem;
		font-weight: 600;
	}

	progress {
		flex: 1 1 120px;
		height: 6px;
		border: 0;
		border-radius: var(--radius-full);
		appearance: none;
		background: var(--neutral-soft);
		overflow: hidden;
	}

	progress::-webkit-progress-bar {
		background: transparent;
	}

	progress::-webkit-progress-value {
		background: var(--accent);
	}

	progress::-moz-progress-bar {
		background: var(--accent);
	}

	.actions {
		display: flex;
		margin-left: calc(-1 * var(--space-3));
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}
</style>
