<script lang="ts">
	import type { Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { describe } from '#lib/task-history.ts';

	let { events }: { events: Schemas['TaskEvent'][] } = $props();
</script>

<details>
	<summary class="section-title">{t('Historial')}</summary>
	<ol>
		{#each events as event (event.id)}
			<li>
				<span>{event.actor_name ?? 'WORKER'} · {describe(event)}</span>
				<time datetime={event.created_at}>{moment(event.created_at)}</time>
			</li>
		{/each}
	</ol>
</details>

<style>
	summary {
		display: list-item;
		cursor: pointer;
	}

	ol {
		margin-top: var(--space-3);
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--space-3);
		padding: var(--space-2) 0;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	time {
		color: var(--text-muted);
	}
</style>
