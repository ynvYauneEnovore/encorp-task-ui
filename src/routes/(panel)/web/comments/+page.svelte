<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import WebComment from '#lib/ui/WebComment.svelte';
	import { commentStatuses } from '#lib/website.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title={t('Comentarios')}>
		{#if data.id}
			<a class="btn btn-secondary" href={resolve('/(panel)/web/comments')}>{t('Ver todos')}</a>
		{:else}
			<select
				class="select"
				aria-label={t('Estado')}
				value={data.status ?? ''}
				onchange={({ currentTarget: { value } }) =>
					goto(resolve(`/(panel)/web/comments?status=${value}`), { reset: false })}
			>
				<option value="">{t('Todos los estados')}</option>
				{#each Object.entries(commentStatuses()) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		{/if}
	</PageHeader>
	<div class="card">
		{#each data.list.data as comment (comment.id)}
			<WebComment {comment} />
		{:else}
			<Notice text={t('No hay comentarios para mostrar.')} />
		{/each}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	.select {
		width: auto;
	}
</style>
