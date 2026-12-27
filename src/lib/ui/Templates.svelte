<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import type { Person } from '#lib/mentions.ts';
	import { recurrences } from '#lib/recurrence.ts';
	import { session } from '#lib/session.svelte.ts';
	import Notice from './Notice.svelte';
	import TemplateForm from './TemplateForm.svelte';

	type Template = Schemas['Template'];

	interface Props {
		projectId: string;
		templates: Template[];
		people: Person[];
		editable: boolean;
	}

	let { projectId, templates, people, editable }: Props = $props();

	let creating = $state(false);
	let editing = $state.raw<Template | null>(null);
	const action = new Action();

	const run = ({ id }: Template) =>
		action.run(async () => {
			const { data } = await body(api.POST('/v1/templates/{id}/run', { params: { path: { id } } }));
			await goto(resolve('/(panel)/tasks/[id]', { id: data.id }));
		});

	function remove({ id, name }: Template) {
		if (!confirm(t('¿Eliminar la plantilla {name}? Sus tareas se conservan.', { name }))) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/templates/{id}', { params: { path: { id } } }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{t('Plantillas')}</h2>
		{#if editable}
			<button class="btn btn-secondary btn-sm" onclick={() => (creating = true)}>
				<Plus size={14} />{t('Crear plantilla')}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#each templates as template (template.id)}
		<article>
			<div>
				<h3>{template.name}</h3>
				<span class="text-muted">
					{recurrences()[template.recurrence]}
					{#if template.recurrence !== 'NONE' && !template.active}· {t('En pausa')}
					{:else if template.next_run}· {t('Próxima: {date}', { date: day(template.next_run) })}
					{/if}
				</span>
			</div>
			{#if session.can('task:create')}
				<button
					class="btn btn-secondary btn-sm"
					disabled={action.running}
					onclick={() => run(template)}
				>
					{t('Usar ahora')}
				</button>
			{/if}
			{#if editable}
				<button class="btn btn-ghost btn-sm" onclick={() => (editing = template)}>
					{t('Editar')}
				</button>
				<button
					class="btn btn-ghost btn-sm"
					disabled={action.running}
					onclick={() => remove(template)}
				>
					{t('Eliminar')}
				</button>
			{/if}
		</article>
	{:else}
		<Notice
			text={t('Una plantilla crea la misma tarea cuando la necesites o cada cierto tiempo.')}
		/>
	{/each}
</section>

{#if creating}<TemplateForm {projectId} {people} onclose={() => (creating = false)} />{/if}
{#if editing}
	<TemplateForm {projectId} {people} template={editing} onclose={() => (editing = null)} />
{/if}

<style>
	.alert {
		margin: var(--space-3) var(--space-5);
	}

	article {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-5);
		font-size: 0.8125rem;
	}

	article + article {
		border-top: 1px solid var(--border-dim);
	}

	div {
		flex: 1 1 180px;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	h3 {
		font-size: 0.875rem;
		font-weight: 500;
	}
</style>
