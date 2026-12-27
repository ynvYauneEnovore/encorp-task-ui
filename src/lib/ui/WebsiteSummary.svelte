<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';

	let { summary }: { summary: Schemas['WebSummary'] } = $props();

	const rows = $derived([
		{
			label: t('Mensajes nuevos'),
			count: summary.new_messages,
			href: resolve('/(panel)/web/messages?status=new')
		},
		...(session.can('web:moderate')
			? [
					{
						label: t('Comentarios por revisar'),
						count: summary.pending_comments,
						href: resolve('/(panel)/web/comments?status=pending')
					}
				]
			: []),
		{
			label: t('Artículos en borrador'),
			count: summary.draft_posts,
			href: resolve('/(panel)/web/posts?status=draft')
		},
		{
			label: t('Artículos programados'),
			count: summary.scheduled_posts,
			href: resolve('/(panel)/web/posts?status=scheduled')
		}
	]);
</script>

<section class="card">
	<header class="card-header"><h2 class="card-title">{t('Sitio web')}</h2></header>
	<ul>
		{#each rows as { label, count, href } (href)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- ya vienen resueltas -->
			<li><a {href}>{label}<strong>{count}</strong></a></li>
		{/each}
	</ul>
</section>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
		list-style: none;
	}

	a {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}

	a:hover {
		background: var(--bg-surface-hover);
	}

	strong {
		font-weight: 600;
		color: var(--text-primary);
		font-variant-numeric: tabular-nums;
	}
</style>
