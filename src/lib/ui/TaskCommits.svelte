<script lang="ts">
	import type { Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';

	let { commits }: { commits: Schemas['Commit'][] } = $props();
</script>

{#if commits.length > 0}
	<section>
		<h2 class="section-title">{t('Commits')} <span class="count">{commits.length}</span></h2>
		<ul>
			{#each commits as commit (commit.commit_id)}
				<li>
					<a
						class="mono"
						href="https://github.com/{commit.repository}/commit/{commit.commit_id}"
						target="_blank"
						rel="noreferrer"
					>
						{commit.commit_id.slice(0, 7)}
					</a>
					<div>
						<p>{commit.message.split('\n')[0]}</p>
						{#if commit.summary}<p class="text-secondary">{commit.summary}</p>{/if}
						<small class="text-muted">
							{commit.author} · {commit.repository} · {moment(commit.created_at)}
						</small>
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	ul {
		margin-top: var(--space-2);
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-3);
		padding: var(--space-2) 0;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	li div {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	a {
		color: var(--accent-fg);
	}

	a:hover {
		text-decoration: underline;
	}
</style>
