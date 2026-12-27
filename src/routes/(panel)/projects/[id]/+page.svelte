<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { projectStatuses } from '#lib/projects.ts';
	import { session } from '#lib/session.svelte.ts';
	import ImportTasks from '#lib/ui/ImportTasks.svelte';
	import Milestones from '#lib/ui/Milestones.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import ProjectForm from '#lib/ui/ProjectForm.svelte';
	import ProjectTeam from '#lib/ui/ProjectTeam.svelte';
	import Repositories from '#lib/ui/Repositories.svelte';
	import Templates from '#lib/ui/Templates.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let editing = $state(false);
	let importing = $state(false);
	const removing = new Action();
	const project = $derived(data.project);
	const status = $derived(projectStatuses()[project.status]);
	const editable = $derived(session.can('project:update'));

	/** Toda la organización si se puede leer; si no, el equipo. */
	const people = $derived(
		data.candidates.length > 0
			? data.candidates.map(({ id, full_name }) => ({ id, name: full_name }))
			: data.team.map(({ membership_id, full_name }) => ({ id: membership_id, name: full_name }))
	);

	function remove() {
		if (!confirm(t('¿Eliminar {name}? Sus tareas dejarán de verse.', { name: project.name })))
			return;
		return removing.run(async () => {
			await body(api.DELETE('/v1/projects/{id}', { params: { path: { id: project.id } } }));
			await goto(resolve('/(panel)/projects'));
		});
	}
</script>

<div class="page">
	<a class="back" href={resolve('/(panel)/projects')}>{t('Proyectos')}</a>
	<PageHeader title={project.name}>
		<div class="toolbar">
			<span class="mono text-muted">{project.key_code}</span>
			<span class="badge {status.tone}">{status.label}</span>
			<a class="btn btn-primary" href={resolve(`/(panel)/tasks?project_id=${project.id}`)}>
				{t('Ver tareas')}
			</a>
			{#if session.can('task:create')}
				<button class="btn btn-secondary" onclick={() => (importing = true)}>
					{t('Importar tareas')}
				</button>
			{/if}
			{#if editable}
				<button class="btn btn-secondary" onclick={() => (editing = true)}>{t('Editar')}</button>
			{/if}
			{#if session.can('project:delete')}
				<button class="btn btn-ghost" disabled={removing.running} onclick={remove}>
					{t('Eliminar')}
				</button>
			{/if}
		</div>
	</PageHeader>
	{#if removing.failure}<p class="alert alert-danger" role="alert">{removing.failure}</p>{/if}

	<div class="columns">
		<div>
			<Milestones projectId={project.id} milestones={data.milestones} {editable} />
			{#if session.can('task:read')}
				<Templates projectId={project.id} templates={data.templates} {people} {editable} />
			{/if}
		</div>
		<div>
			<ProjectTeam
				projectId={project.id}
				team={data.team}
				candidates={data.candidates}
				{editable}
			/>
			<Repositories projectId={project.id} repositories={data.repositories} />
		</div>
	</div>
</div>

{#if importing}
	<ImportTasks projectId={project.id} onclose={() => (importing = false)} />
{/if}
{#if editing}<ProjectForm {project} onclose={() => (editing = false)} />{/if}

<style>
	.back {
		align-self: flex-start;
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	.back:hover {
		text-decoration: underline;
	}

	.columns {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		align-items: start;
		gap: var(--space-5);
	}

	.columns > div {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	@media (max-width: 1000px) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
