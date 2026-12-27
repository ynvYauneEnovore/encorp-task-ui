<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Plus } from '@lucide/svelte';
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import { projectStatuses, type ProjectStatus } from '#lib/projects.ts';
	import { session } from '#lib/session.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import ProjectForm from '#lib/ui/ProjectForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let creating = $state(false);

	const filter = (status: string) =>
		goto(
			status
				? resolve(`/(panel)/projects?status=${status as ProjectStatus}`)
				: resolve('/(panel)/projects')
		);
</script>

<div class="page">
	<PageHeader title={t('Proyectos')}>
		<div class="toolbar">
			<select
				class="select"
				aria-label={t('Estado')}
				value={data.status ?? ''}
				onchange={({ currentTarget }) => filter(currentTarget.value)}
			>
				<option value="">{t('Todos los estados')}</option>
				{#each Object.entries(projectStatuses()) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
			{#if session.can('project:create')}
				<button class="btn btn-primary" onclick={() => (creating = true)}>
					<Plus size={16} />{t('Crear proyecto')}
				</button>
			{/if}
		</div>
	</PageHeader>

	<div class="card table-wrap">
		{#if data.projects.data.length > 0}
			<table class="table">
				<thead>
					<tr>
						<th>{t('Proyecto')}</th>
						<th>{t('Clave')}</th>
						<th>{t('Estado')}</th>
						<th>{t('Desde')}</th>
					</tr>
				</thead>
				<tbody>
					{#each data.projects.data as project (project.id)}
						<tr>
							<td class="cell-strong">
								<a href={resolve('/(panel)/projects/[id]', { id: project.id })}>{project.name}</a>
							</td>
							<td class="mono">{project.key_code}</td>
							<td>
								<span class="badge {projectStatuses()[project.status].tone}">
									{projectStatuses()[project.status].label}
								</span>
							</td>
							<td>{day(project.created_at)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<Notice
				text={data.status
					? t('No hay proyectos en ese estado.')
					: t('Todavía no hay proyectos que puedas ver.')}
			/>
		{/if}
	</div>
	<Pagination meta={data.projects.meta} />
</div>

{#if creating}<ProjectForm onclose={() => (creating = false)} />{/if}

<style>
	/* Toda la fila abre el proyecto. */
	tr {
		position: relative;
	}

	td a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
</style>
