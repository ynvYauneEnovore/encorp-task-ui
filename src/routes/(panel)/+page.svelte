<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import { priorities, statuses } from '#lib/tasks.ts';
	import DueDate from '#lib/ui/DueDate.svelte';
	import NewTenant from '#lib/ui/NewTenant.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import WebsiteSummary from '#lib/ui/WebsiteSummary.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const staff = $derived(session.me?.staff);
	const firstName = $derived(staff?.full_name.split(' ')[0] ?? '');
</script>

<svelte:head><title>{t('Inicio')} · WORKER</title></svelte:head>

<div class="page">
	<h1>{t('Hola, {name}', { name: firstName })}</h1>

	{#if !session.membership}
		{#if session.me?.platform_admin}
			<section class="card first">
				<header class="card-header">
					<div>
						<h2 class="card-title">{t('Crea tu primera organización')}</h2>
						<p class="card-subtitle">
							{t('Las tareas y los proyectos se guardan dentro de una organización.')}
						</p>
					</div>
				</header>
				<div class="card-body"><NewTenant /></div>
			</section>
		{:else}
			<Notice
				title={t('Aún no perteneces a ninguna organización.')}
				text={t('Pide a quien administra tu organización que te agregue con tu correo {email}.', {
					email: staff?.email ?? ''
				})}
			/>
		{/if}
	{:else if data.counts}
		<dl class="card">
			<div>
				<dt>{t('Mis tareas')}</dt>
				<dd>{data.counts.mine}</dd>
			</div>
			<div class={{ late: data.counts.overdue > 0 }}>
				<dt>{t('Vencidas')}</dt>
				<dd>{data.counts.overdue}</dd>
			</div>
			<div>
				<dt>{t('Todas las tareas')}</dt>
				<dd>{data.counts.all}</dd>
			</div>
		</dl>

		<section class="card">
			<header class="card-header"><h2 class="card-title">{t('Mis tareas')}</h2></header>
			{#each data.tasks as task (task.id)}
				<article>
					<span class="mono text-muted">{task.reference}</span>
					<a class="title" href={resolve('/(panel)/tasks/[id]', { id: task.id })}>{task.title}</a>
					<span class="badge {statuses[task.status].tone}">{statuses[task.status].label}</span>
					<span class="badge {priorities[task.priority].tone}">
						{priorities[task.priority].label}
					</span>
					<DueDate {task} />
				</article>
			{:else}
				<Notice text={t('No tienes tareas asignadas.')} />
			{/each}
		</section>
	{/if}
	{#if data.website}<WebsiteSummary summary={data.website} />{/if}
</div>

<style>
	h1 {
		font-size: 1.375rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.first {
		max-width: 520px;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
	}

	dl div {
		padding: var(--space-4) var(--space-5);
	}

	dl div + div {
		border-left: 1px solid var(--border-dim);
	}

	dt {
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	dd {
		font-size: 1.5rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.late dd {
		color: var(--danger);
	}

	article {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		padding: var(--space-3) var(--space-5);
	}

	article + article {
		border-top: 1px solid var(--border-dim);
	}

	.title:hover {
		text-decoration: underline;
	}

	.title {
		flex: 1 1 200px;
		min-width: 0;
		font-weight: 500;
	}
</style>
