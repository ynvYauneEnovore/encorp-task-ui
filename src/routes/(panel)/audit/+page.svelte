<script lang="ts">
	import { action, entity, succeeded } from '#lib/audit.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title={t('Auditoría')} />
	<div class="card table-wrap">
		{#if data.list.data.length > 0}
			<table class="table">
				<thead>
					<tr>
						<th>{t('Fecha')}</th>
						<th>{t('Persona')}</th>
						<th>{t('Acción')}</th>
						<th>{t('Dónde')}</th>
						<th>{t('Resultado')}</th>
					</tr>
				</thead>
				<tbody>
					{#each data.list.data as entry (entry.id)}
						<tr>
							<td><time datetime={entry.created_at}>{moment(entry.created_at)}</time></td>
							<td class="cell-strong">{entry.actor_name ?? t('Sin sesión')}</td>
							<td>{action(entry.method)}</td>
							<td title={`${entry.method} ${entry.path}`}>{entity(entry.entity)}</td>
							<td>
								<span class="badge {succeeded(entry) ? 'badge-success' : 'badge-danger'}">
									{succeeded(entry)
										? t('Hecho')
										: t('Rechazado ({code})', { code: entry.status_code })}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<Notice text={t('Todavía no hay registros.')} />
		{/if}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	time {
		white-space: nowrap;
	}
</style>
