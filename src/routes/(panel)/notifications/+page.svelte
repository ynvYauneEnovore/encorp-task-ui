<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { inbox } from '#lib/inbox.svelte.ts';
	import { destination, excerpt, headline, type Notice as Item } from '#lib/notices.ts';
	import { session } from '#lib/session.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const action = new Action();

	const tenantName = (id: string | null | undefined) =>
		session.me?.memberships.find(({ tenant_id }) => tenant_id === id)?.tenant_name;
	const many = $derived((session.me?.memberships.length ?? 0) > 1);

	/** También al llegar uno nuevo con la bandeja abierta. */
	$effect(() => {
		if (inbox.unseen === 0) return;
		void inbox
			.see()
			.then(() => invalidateAll())
			.catch(() => {});
	});

	const open = (notice: Item) =>
		action.run(async () => {
			if (!notice.read_at) {
				await body(
					api.PUT('/v1/me/notifications/{id}/read', { params: { path: { id: notice.id } } })
				);
			}
			const page = destination(notice);
			if (!page) return invalidateAll();
			if (notice.tenant_id) session.choose(notice.tenant_id);
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- ya viene resuelta
			await goto(page);
		});

	const readAll = () =>
		action.run(async () => {
			await body(api.PUT('/v1/me/notifications/read'));
			await invalidateAll();
		});
</script>

<div class="page">
	<PageHeader title={t('Avisos')}>
		<div class="actions">
			<a
				class="btn btn-secondary"
				href={resolve(data.unread ? '/(panel)/notifications' : '/(panel)/notifications?unread')}
			>
				{data.unread ? t('Ver todos') : t('Ver sin leer')}
			</a>
			<button class="btn btn-secondary" disabled={action.running} onclick={readAll}>
				{t('Marcar todo como leído')}
			</button>
		</div>
	</PageHeader>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}

	<div class="card">
		{#each data.list.data as notice (notice.id)}
			<button class={['notice', !notice.read_at && 'unread']} onclick={() => open(notice)}>
				<strong>{headline(notice)}</strong>
				{#if !notice.read_at}<span class="sr-only">{t('Sin leer')}</span>{/if}
				<time datetime={notice.created_at}>{moment(notice.created_at)}</time>
				<span class="detail">
					{#if notice.task_id}<span class="mono">{notice.task_ref}</span>{/if}
					{notice.task_title}
					{#if many && tenantName(notice.tenant_id)}· {tenantName(notice.tenant_id)}{/if}
				</span>
				{#if excerpt(notice)}<q>{excerpt(notice)}</q>{/if}
			</button>
		{:else}
			<Notice text={data.unread ? t('Leíste todos tus avisos.') : t('Aún no tienes avisos.')} />
		{/each}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	.card {
		overflow: hidden;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.notice {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 2px var(--space-3);
		width: 100%;
		padding: var(--space-3) var(--space-5);
		border: 0;
		background: none;
		font-size: 0.8125rem;
		text-align: left;
		cursor: pointer;
	}

	.notice + .notice {
		border-top: 1px solid var(--border-dim);
	}

	.notice:hover {
		background: var(--bg-surface-hover);
	}

	.unread {
		box-shadow: inset 3px 0 0 var(--accent);
	}

	strong {
		font-weight: 500;
	}

	.unread strong {
		font-weight: 600;
	}

	time {
		color: var(--text-muted);
	}

	.detail,
	q {
		grid-column: 1 / -1;
		color: var(--text-secondary);
		overflow-wrap: anywhere;
	}
</style>
