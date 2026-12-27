<script lang="ts">
	import { resolve } from '$app/paths';
	import { GitCommitHorizontal } from '@lucide/svelte';
	import { deed } from '#lib/activity.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title={t('Actividad')} />
	<div class="card">
		<ul>
			{#each data.list.data as item (item.id)}
				<li>
					{#if item.kind === 'commit'}
						<span class="commit"><GitCommitHorizontal size={17} /></span>
					{:else}
						<Avatar name={item.actor_name ?? '?'} size={30} />
					{/if}
					<div>
						<p><strong>{item.actor_name ?? t('Alguien')}</strong> {deed(item)}</p>
						{#if item.task_id}
							<a href={resolve('/(panel)/tasks/[id]', { id: item.task_id })}>
								<span class="mono">{item.task_ref}</span>
								{item.title}
							</a>
						{:else}
							<span class="title">{item.title}</span>
						{/if}
					</div>
					<time datetime={item.created_at}>{moment(item.created_at)}</time>
				</li>
			{/each}
		</ul>
		{#if data.list.data.length === 0}<Notice text={t('Todavía no hay actividad.')} />{/if}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	ul {
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 30px 1fr auto;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		font-size: 0.8125rem;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	li div {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	strong {
		font-weight: 600;
	}

	a,
	.title,
	time {
		color: var(--text-secondary);
	}

	a:hover {
		text-decoration: underline;
	}

	.commit {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: var(--radius-full);
		background: var(--neutral-soft);
	}

	@media (max-width: 576px) {
		time {
			grid-column: 2;
		}
	}
</style>
