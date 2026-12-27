<script lang="ts">
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { language, moment, t } from '#lib/i18n/index.svelte.ts';
	import DayColumns from '#lib/ui/DayColumns.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import { lastDays, type AiDay } from '#lib/usage.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let detail = $state.raw<Schemas['AiCallDetail'] | null>(null);
	const opening = new Action();
	const days = $derived(lastDays(data.usage, new Date().toISOString().slice(0, 10)));

	const total = (key: Exclude<keyof AiDay, 'day'>) =>
		days.reduce((sum, entry) => sum + entry[key], 0).toLocaleString(language.locale);

	const open = (id: string) =>
		opening.run(async () => {
			detail = (await body(api.GET('/v1/ai/calls/{id}', { params: { path: { id } } }))).data;
		});
</script>

<div class="page">
	<PageHeader title={t('Uso de IA')}>
		<a class="btn btn-secondary" href={resolve(data.failed ? '/(panel)/ai' : '/(panel)/ai?failed')}>
			{data.failed ? t('Ver todas') : t('Ver con error')}
		</a>
	</PageHeader>

	<dl>
		<div class="card card-body">
			<dt>{t('Consultas en 30 días')}</dt>
			<dd>{total('calls')}</dd>
		</div>
		<div class="card card-body">
			<dt>{t('Con error')}</dt>
			<dd>{total('errors')}</dd>
		</div>
		<div class="card card-body">
			<dt>{t('Tokens enviados')}</dt>
			<dd>{total('prompt_tokens')}</dd>
		</div>
		<div class="card card-body">
			<dt>{t('Tokens recibidos')}</dt>
			<dd>{total('output_tokens')}</dd>
		</div>
	</dl>
	{#if data.usage.length > 0}<DayColumns title={t('Consultas por día')} {days} />{/if}
	{#if opening.failure}<p class="alert alert-danger" role="alert">{opening.failure}</p>{/if}

	<div class="card table-wrap">
		{#if data.list.data.length > 0}
			<table class="table">
				<thead>
					<tr>
						<th>{t('Fecha')}</th>
						<th>{t('Commit')}</th>
						<th>{t('Modelo')}</th>
						<th>{t('Tokens')}</th>
						<th>{t('Resultado')}</th>
						<th class="col-actions"></th>
					</tr>
				</thead>
				<tbody>
					{#each data.list.data as call (call.id)}
						<tr>
							<td class="date">{moment(call.created_at)}</td>
							<td class="cell-strong">{call.reference ?? call.purpose}</td>
							<td>{call.model}</td>
							<td>{(call.prompt_tokens ?? 0) + (call.output_tokens ?? 0)}</td>
							<td>
								<span class="badge {call.status === 'ok' ? 'badge-success' : 'badge-danger'}">
									{call.status === 'ok' ? t('Hecho') : t('Con error')}
								</span>
							</td>
							<td class="col-actions">
								<button
									class="btn btn-ghost btn-sm"
									disabled={opening.running}
									onclick={() => open(call.id)}
								>
									{t('Ver')}
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<Notice text={t('Aquí aparece cada consulta que explica un commit.')} />
		{/if}
	</div>
	<Pagination meta={data.list.meta} />
</div>

{#if detail}
	<Dialog title={detail.reference ?? detail.purpose} onclose={() => (detail = null)}>
		{#if detail.error}<p class="alert alert-danger">{detail.error}</p>{/if}
		{#each [[t('Respuesta'), detail.output], [t('Enviado'), detail.input], [t('Instrucciones'), detail.system_prompt]] as [label, text] (label)}
			{#if text}
				<h3 class="field-label">{label}</h3>
				<pre>{text}</pre>
			{/if}
		{/each}
	</Dialog>
{/if}

<style>
	dl {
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

	.date {
		white-space: nowrap;
	}

	pre {
		margin: var(--space-1) 0 var(--space-4);
		padding: var(--space-3);
		border-radius: var(--radius-md);
		background: var(--bg-subtle);
		font-size: 0.75rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
