<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Plus } from '@lucide/svelte';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { postStatuses } from '#lib/posts.ts';
	import { session } from '#lib/session.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const applied = $derived(data.q ?? '');
	let query = $derived(applied);

	function show(status: string, q: string) {
		const filters = new URLSearchParams({ ...(status && { status }), ...(q && { q }) });
		return goto(resolve(`/(panel)/web/posts?${filters}`), { reset: false });
	}
</script>

<div class="page">
	<PageHeader title={t('Artículos')}>
		<div class="actions">
			<a class="btn btn-secondary" href={resolve('/(panel)/web/catalog')}>
				{t('Autores y temas')}
			</a>
			{#if session.can('web:write')}
				<a class="btn btn-primary" href={resolve('/(panel)/web/posts/new')}>
					<Plus size={16} />{t('Escribir artículo')}
				</a>
			{/if}
		</div>
	</PageHeader>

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
				aria-label={t('Buscar por título')}
				placeholder={t('Buscar por título')}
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
			{#each Object.entries(postStatuses()) as [value, { label }] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</div>

	<div class="card table-wrap">
		{#if data.list.data.length > 0}
			<table class="table">
				<thead>
					<tr>
						<th>{t('Título')}</th>
						<th>{t('Estado')}</th>
						<th>{t('Autor')}</th>
						<th>{t('Idiomas')}</th>
						<th>{t('Publicación')}</th>
					</tr>
				</thead>
				<tbody>
					{#each data.list.data as post (post.id)}
						<tr>
							<td class="cell-strong">
								<a href={resolve('/(panel)/web/posts/[id]', { id: post.id })}>{post.title}</a>
								{#if post.featured}<span class="badge badge-accent">{t('Destacado')}</span>{/if}
								{#if post.pending_comments > 0}
									<span class="badge badge-warning">
										{t('Comentarios pendientes: {count}', { count: post.pending_comments })}
									</span>
								{/if}
							</td>
							<td>
								<span class="badge {postStatuses()[post.status].tone}">
									{postStatuses()[post.status].label}
								</span>
							</td>
							<td>{post.author_name}</td>
							<td class="locales">{post.locales.join(', ')}</td>
							<td>{post.published_at ? moment(post.published_at) : t('Sin fecha')}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<Notice
				text={data.q || data.status
					? t('Ningún artículo coincide con estos filtros.')
					: t('Aún no hay artículos.')}
			/>
		{/if}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	form {
		flex: 1 1 200px;
		max-width: 320px;
	}

	a:not(.btn):hover {
		text-decoration: underline;
	}

	.locales {
		text-transform: uppercase;
	}
</style>
