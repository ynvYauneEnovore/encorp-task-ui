<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from './Avatar.svelte';

	let { taskId, comments }: { taskId: string; comments: Schemas['Comment'][] } = $props();

	let content = $state('');
	const action = new Action();

	const removable = (comment: Schemas['Comment']) =>
		session.membership?.role === 'ADMIN' ||
		comment.author_membership_id === session.membership?.membership_id;

	async function send(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const params = { path: { id: taskId } };
			await body(api.POST('/v1/tasks/{id}/comments', { params, body: { content } }));
			content = '';
			await invalidateAll();
		});
	}

	function remove(commentId: string) {
		if (!confirm(t('¿Eliminar este comentario?'))) return;
		return action.run(async () => {
			const params = { path: { id: taskId, comment_id: commentId } };
			await body(api.DELETE('/v1/tasks/{id}/comments/{comment_id}', { params }));
			await invalidateAll();
		});
	}
</script>

<section>
	<h2 class="section-title">
		{t('Comentarios')} <span class="count">{comments.length}</span>
	</h2>
	{#each comments as comment (comment.id)}
		<article>
			<Avatar name={comment.author_name} src={comment.author_avatar_url} size={28} />
			<div>
				<header>
					<strong>{comment.author_name}</strong>
					<time datetime={comment.created_at}>{moment(comment.created_at)}</time>
					{#if removable(comment)}
						<button
							class="btn btn-ghost btn-sm"
							disabled={action.running}
							onclick={() => remove(comment.id)}
						>
							{t('Eliminar')}
						</button>
					{/if}
				</header>
				<p>{comment.content}</p>
			</div>
		</article>
	{/each}
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#if session.can('comment:create')}
		<form onsubmit={send}>
			<textarea
				class="textarea"
				aria-label={t('Escribe un comentario')}
				placeholder={t('Escribe un comentario')}
				bind:value={content}
				required
				maxlength="5000"
				rows="3"></textarea>
			<button class="btn btn-primary" disabled={action.running}>{t('Comentar')}</button>
		</form>
	{/if}
</section>

<style>
	section,
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	form button {
		align-self: flex-start;
	}

	article {
		display: flex;
		gap: var(--space-3);
	}

	article div {
		flex: 1;
		min-width: 0;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-2);
		min-height: 28px;
		font-size: 0.8125rem;
	}

	time {
		flex: 1;
		color: var(--text-muted);
	}

	p {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
