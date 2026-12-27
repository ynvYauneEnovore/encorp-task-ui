<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import MessageDetail from '#lib/ui/MessageDetail.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import { messageStatuses } from '#lib/website.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const applied = $derived(data.q ?? '');
	let query = $derived(applied);

	function show(status: string, q: string) {
		const filters = new URLSearchParams({ ...(status && { status }), ...(q && { q }) });
		return goto(resolve(`/(panel)/web/messages?${filters}`), { reset: false });
	}
</script>

<div class="page">
	<PageHeader title={t('Mensajes')}>
		{#if data.id}
			<a class="btn btn-secondary" href={resolve('/(panel)/web/messages')}>{t('Ver todos')}</a>
		{:else}
			<a class="btn btn-secondary" href={resolve('/(panel)/web/emails')}>
				{t('Correos enviados')}
			</a>
		{/if}
	</PageHeader>

	{#if data.id}
		{#each data.list.data as message (message.id)}
			<MessageDetail {message} team={data.team} sent={data.sent} />
		{:else}
			<div class="card"><Notice text={t('Este mensaje ya no existe.')} /></div>
		{/each}
	{:else}
		<div class="toolbar">
			<form
				role="search"
				onsubmit={(event) => {
					event.preventDefault();
					void show(data.status ?? '', query.trim());
				}}
			>
				<input
					class="input"
					type="search"
					aria-label={t('Buscar mensajes')}
					placeholder={t('Buscar mensajes')}
					bind:value={query}
				/>
			</form>
			<select
				class="select"
				aria-label={t('Estado')}
				value={data.status ?? ''}
				onchange={({ currentTarget }) => show(currentTarget.value, applied)}
			>
				<option value="">{t('Todos los estados')}</option>
				{#each Object.entries(messageStatuses()) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		</div>

		<div class="card table-wrap">
			{#if data.list.data.length > 0}
				<table class="table">
					<thead>
						<tr>
							<th>{t('De')}</th>
							<th>{t('Mensaje')}</th>
							<th>{t('Estado')}</th>
							<th>{t('A cargo de')}</th>
							<th>{t('Fecha')}</th>
						</tr>
					</thead>
					<tbody>
						{#each data.list.data as message (message.id)}
							<tr>
								<td class="cell-strong">
									<a href={resolve(`/(panel)/web/messages?id=${message.id}`)}>{message.name}</a>
								</td>
								<td><div class="text truncate">{message.message ?? message.service ?? ''}</div></td>
								<td>
									<span class="badge {messageStatuses()[message.status].tone}">
										{messageStatuses()[message.status].label}
									</span>
								</td>
								<td>{message.assigned_name ?? t('Nadie')}</td>
								<td>{moment(message.created_at)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<Notice
					text={data.q || data.status
						? t('Ningún mensaje coincide con estos filtros.')
						: t('Aún no llegaron mensajes desde el sitio.')}
				/>
			{/if}
		</div>
		<Pagination meta={data.list.meta} />
	{/if}
</div>

<style>
	form {
		flex: 1 1 200px;
		max-width: 320px;
	}

	.cell-strong a:hover {
		text-decoration: underline;
	}

	.text {
		max-width: 340px;
	}
</style>
