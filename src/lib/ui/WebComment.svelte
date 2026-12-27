<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { commentStatuses, type CommentStatus } from '#lib/website.ts';

	let { comment }: { comment: Schemas['WebComment'] } = $props();

	let replying = $state(false);
	let content = $state('');
	const action = new Action();
	const params = $derived({ path: { id: comment.id } });

	const actions = $derived(
		(
			[
				['approved', t('Aprobar')],
				['rejected', t('Rechazar')],
				['spam', t('Es spam')]
			] satisfies [CommentStatus, string][]
		).filter(([status]) => status !== comment.status)
	);
	const answerable = $derived(comment.status === 'pending' || comment.status === 'approved');

	const moderate = (status: CommentStatus) =>
		action.run(async () => {
			await body(api.PATCH('/v1/web/comments/{id}', { params, body: { status } }));
			await invalidateAll();
		});

	const reply = (event: SubmitEvent) => {
		event.preventDefault();
		return action.run(async () => {
			await body(api.POST('/v1/web/comments/{id}/reply', { params, body: { content } }));
			content = '';
			replying = false;
			await invalidateAll();
		});
	};
</script>

<article>
	<header>
		<strong>{comment.name}</strong>
		{#if comment.is_staff_reply}<span class="badge badge-info">{t('Equipo')}</span>{/if}
		<span class="badge {commentStatuses()[comment.status].tone}">
			{commentStatuses()[comment.status].label}
		</span>
		<span class="text-muted">
			{#if comment.email}{comment.email} ·{/if}
			{moment(comment.created_at)}
		</span>
	</header>
	<p class="text-secondary">
		{t('En')}
		<a href={resolve('/(panel)/web/posts/[id]', { id: comment.post_id })}>{comment.post_title}</a>
		{#if comment.parent_name}· {t('responde a {name}', { name: comment.parent_name })}{/if}
	</p>
	{#if comment.parent_content}<q>{comment.parent_content}</q>{/if}
	<p class="text">{comment.content}</p>
	{#if comment.moderated_by_name && !comment.is_staff_reply}
		<p class="text-muted">{t('Revisado por {name}', { name: comment.moderated_by_name })}</p>
	{/if}
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}

	{#if replying && answerable}
		<form class="form" onsubmit={reply}>
			<textarea
				class="textarea"
				aria-label={t('Respuesta')}
				bind:value={content}
				rows="3"
				required
				maxlength="2000"></textarea>
			<span class="field-hint">
				{comment.status === 'pending'
					? t('Se publica en el sitio y aprueba el comentario.')
					: t('Se publica en el sitio.')}
			</span>
			<div class="actions">
				<button class="btn btn-primary btn-sm" disabled={action.running}>
					{t('Publicar respuesta')}
				</button>
				<button class="btn btn-ghost btn-sm" type="button" onclick={() => (replying = false)}>
					{t('Cancelar')}
				</button>
			</div>
		</form>
	{:else}
		<div class="actions">
			{#each actions as [status, label] (status)}
				<button
					class={['btn btn-sm', status === 'approved' ? 'btn-secondary' : 'btn-ghost']}
					disabled={action.running}
					onclick={() => moderate(status)}
				>
					{label}
				</button>
			{/each}
			{#if answerable && !comment.is_staff_reply}
				<button class="btn btn-ghost btn-sm" onclick={() => (replying = true)}>
					{t('Responder')}
				</button>
			{/if}
		</div>
	{/if}
</article>

<style>
	article {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-4) var(--space-5);
		font-size: 0.8125rem;
		overflow-wrap: anywhere;
	}

	article + :global(article) {
		border-top: 1px solid var(--border-dim);
	}

	header,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	a {
		text-decoration: underline;
	}

	q {
		padding-left: var(--space-3);
		border-left: 2px solid var(--border-dim);
		color: var(--text-secondary);
	}

	.text {
		font-size: 0.875rem;
		white-space: pre-wrap;
	}
</style>
