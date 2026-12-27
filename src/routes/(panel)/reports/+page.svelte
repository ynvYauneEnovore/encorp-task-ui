<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Download } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { download } from '#lib/download.ts';
	import { duration } from '#lib/format.ts';
	import { language, t } from '#lib/i18n/index.svelte.ts';
	import { priorities, statuses } from '#lib/tasks.ts';
	import BarList from '#lib/ui/BarList.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import ProgressTable from '#lib/ui/ProgressTable.svelte';
	import { _periods } from './+page.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const exporting = new Action();
	const report = $derived(data.report);
	const totals = $derived([
		{ label: t('Abiertas'), value: report.tasks.open },
		{ label: t('Terminadas'), value: report.tasks.done },
		{ label: t('Vencidas'), value: report.overdue },
		{ label: t('Tiempo trabajado'), value: duration(report.tracked_minutes) }
	]);

	const show = (change: { project_id?: string; days?: number }) => {
		const { project_id, days } = { ...data.query, ...change };
		const project = project_id ? `&project_id=${project_id}` : '';
		return goto(resolve(`/(panel)/reports?days=${days}${project}`), { reset: false });
	};

	const save = (format: 'xlsx' | 'pdf') =>
		exporting.run(async () => {
			const query = { ...data.query, format, lang: language.locale };
			const file = await body(
				api.GET('/v1/reports/summary/export', { params: { query }, parseAs: 'blob' })
			);
			download(file, `${t('reporte')}-${new Date().toISOString().slice(0, 10)}.${format}`);
		});
</script>

<div class="page">
	<PageHeader title={t('Reportes')}>
		<div class="actions">
			{#each ['xlsx', 'pdf'] as const as format (format)}
				<button class="btn btn-secondary" disabled={exporting.running} onclick={() => save(format)}>
					<Download size={15} />{format === 'pdf' ? 'PDF' : 'Excel'}
				</button>
			{/each}
		</div>
	</PageHeader>

	<div class="toolbar">
		<select
			class="select"
			aria-label={t('Proyecto')}
			value={data.query.project_id ?? ''}
			onchange={({ currentTarget }) => show({ project_id: currentTarget.value })}
		>
			<option value="">{t('Todos los proyectos')}</option>
			{#each data.projects as { id, name } (id)}<option value={id}>{name}</option>{/each}
		</select>
		<select
			class="select"
			aria-label={t('Periodo del tiempo trabajado')}
			value={data.query.days}
			onchange={({ currentTarget }) => show({ days: Number(currentTarget.value) })}
		>
			{#each _periods as days (days)}
				<option value={days}>{t('Tiempo: últimos {days} días', { days })}</option>
			{/each}
		</select>
	</div>
	{#if exporting.failure}<p class="alert alert-danger" role="alert">{exporting.failure}</p>{/if}

	<dl class="totals">
		{#each totals as { label, value } (label)}
			<div class="card card-body">
				<dt>{label}</dt>
				<dd>{value}</dd>
			</div>
		{/each}
	</dl>

	<div class="pair">
		<BarList
			title={t('Por estado')}
			items={report.by_status.map(({ status, count }) => ({
				label: statuses[status].label,
				value: count
			}))}
		/>
		<BarList
			title={t('Por prioridad')}
			items={report.by_priority.map(({ priority, count }) => ({
				label: priorities[priority].label,
				value: count
			}))}
		/>
	</div>

	{#if report.projects.length > 0}
		<ProgressTable
			title={t('Proyectos')}
			column={t('Proyecto')}
			rows={report.projects.map((project) => ({
				...project,
				href: resolve('/(panel)/projects/[id]', { id: project.id })
			}))}
		/>
	{/if}
	{#if report.people.length > 0}
		<ProgressTable
			title={t('Personas')}
			column={t('Persona')}
			rows={report.people.map(({ membership_id, name, ...rest }) => ({
				id: membership_id ?? '',
				name: name ?? t('Sin asignar'),
				...rest
			}))}
		/>
	{/if}
</div>

<style>
	.actions {
		display: flex;
		gap: var(--space-2);
	}

	.totals {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: var(--space-4);
	}

	dt {
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	dd {
		font-size: 1.5rem;
		font-weight: 600;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: var(--space-4);
	}
</style>
