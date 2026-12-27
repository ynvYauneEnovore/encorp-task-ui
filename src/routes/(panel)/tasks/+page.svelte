<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Columns3, List, Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import { changeFilters, type FilterName } from '#lib/task-filters.ts';
	import { priorities, statuses, type Task, type TaskStatus } from '#lib/tasks.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import TaskBoard from '#lib/ui/TaskBoard.svelte';
	import TaskForm from '#lib/ui/TaskForm.svelte';
	import TaskList from '#lib/ui/TaskList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let creating = $state(false);
	const applied = $derived(data.filters.q ?? '');
	/** Lo que se escribe; vuelve al filtro aplicado solo cuando este cambia. */
	let query = $derived(applied);
	const moving = new Action();

	const link = (changes: Partial<Record<FilterName, string>>) =>
		resolve(`/(panel)/tasks?${changeFilters(page.url.searchParams, changes)}`);

	const filter = (name: FilterName, value: string) =>
		goto(link({ [name]: value }), { reset: false });

	function search(event: SubmitEvent) {
		event.preventDefault();
		void filter('q', query.trim());
	}

	const move = (task: Task, status: TaskStatus) =>
		moving.run(async () => {
			const params = { path: { id: task.id } };
			await body(api.PATCH('/v1/tasks/{id}', { params, body: { status } }));
			await invalidateAll();
		});
</script>

<div class="page">
	<PageHeader title={t('Tareas')}>
		{#if session.can('task:create') && data.projects.length > 0}
			<button class="btn btn-primary" onclick={() => (creating = true)}>
				<Plus size={16} />{t('Crear tarea')}
			</button>
		{/if}
	</PageHeader>

	<div class="toolbar">
		<form role="search" onsubmit={search}>
			<input
				class="input"
				type="search"
				bind:value={query}
				aria-label={t('Buscar por título o referencia')}
				placeholder={t('Buscar por título o referencia')}
			/>
		</form>
		<select
			class="select"
			aria-label={t('Proyecto')}
			value={data.filters.project_id ?? ''}
			onchange={({ currentTarget }) => filter('project_id', currentTarget.value)}
		>
			<option value="">{t('Todos los proyectos')}</option>
			{#each data.projects as { id, name } (id)}<option value={id}>{name}</option>{/each}
		</select>
		<select
			class="select"
			aria-label={t('Prioridad')}
			value={data.filters.priority ?? ''}
			onchange={({ currentTarget }) => filter('priority', currentTarget.value)}
		>
			<option value="">{t('Todas las prioridades')}</option>
			{#each Object.entries(priorities) as [value, { label }] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
		<select
			class="select"
			aria-label={t('Mostrar')}
			value={data.filters.scope ?? ''}
			onchange={({ currentTarget }) => filter('scope', currentTarget.value)}
		>
			<option value="">{t('Todas las tareas')}</option>
			<option value="mine">{t('Mis tareas')}</option>
			<option value="overdue">{t('Vencidas')}</option>
		</select>
		{#if data.list}
			<select
				class="select"
				aria-label={t('Estado')}
				value={data.status ?? ''}
				onchange={({ currentTarget }) => filter('status', currentTarget.value)}
			>
				<option value="">{t('Todos los estados')}</option>
				{#each Object.entries(statuses) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		{/if}
		<a class="btn btn-secondary view" href={link({ view: data.list ? '' : 'list', status: '' })}>
			{#if data.list}<Columns3 size={16} />{t('Ver tablero')}{:else}<List size={16} />{t(
					'Ver lista'
				)}{/if}
		</a>
	</div>

	{#if moving.failure}<p class="alert alert-danger" role="alert">{moving.failure}</p>{/if}

	{#if data.list}
		<div class="card table-wrap">
			{#if data.list.data.length > 0}
				<TaskList tasks={data.list.data} />
			{:else}
				<Notice text={t('Ninguna tarea coincide con estos filtros.')} />
			{/if}
		</div>
		<Pagination meta={data.list.meta} />
	{:else}
		<TaskBoard columns={data.columns} onmove={session.can('task:update') ? move : undefined} />
	{/if}
</div>

{#if creating}
	<TaskForm
		projects={data.projects}
		projectId={data.filters.project_id}
		onclose={() => (creating = false)}
	/>
{/if}

<style>
	form {
		flex: 1 1 200px;
		max-width: 320px;
	}

	.view {
		margin-left: auto;
	}

	@media (max-width: 768px) {
		form {
			max-width: none;
		}
	}
</style>
