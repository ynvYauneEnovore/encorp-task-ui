<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { onDestroy, tick } from 'svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { live } from '#lib/live.svelte.ts';
	import { insertMention, mentionAt, mentioned, type Person } from '#lib/mentions.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from './Avatar.svelte';

	interface Props {
		taskId: string;
		comments: Schemas['Comment'][];
		people: Person[];
	}

	let { taskId, comments, people }: Props = $props();

	let content = $state('');
	let field = $state<HTMLTextAreaElement>();
	/** Lo escrito tras `@`; `null` si no se está mencionando a nadie. */
	let typed = $state<string | null>(null);
	let chosen: Person[] = [];
	const action = new Action();

	const suggested = $derived(
		typed === null
			? []
			: people
					.filter(({ name }) => name.toLowerCase().includes((typed ?? '').toLowerCase()))
					.slice(0, 6)
	);

	let quiet: ReturnType<typeof setTimeout> | undefined;
	let announced = 0;

	function write() {
		typed = mentionAt(content, field?.selectionStart ?? content.length);
		// Un aviso cada tres segundos alcanza para que los demás lo vean.
		if (Date.now() - announced > 3000) {
			announced = Date.now();
			live.typing(taskId, true);
		}
		clearTimeout(quiet);
		quiet = setTimeout(rest, 4000);
	}

	function rest() {
		clearTimeout(quiet);
		if (announced > 0) live.typing(taskId, false);
		announced = 0;
	}

	async function mention(person: Person) {
		if (!field) return;
		const { text, caret } = insertMention(content, field.selectionStart, person.name);
		content = text;
		chosen.push(person);
		typed = null;
		await tick();
		field.focus();
		field.setSelectionRange(caret, caret);
	}

	onDestroy(rest);

	const removable = (comment: Schemas['Comment']) =>
		session.membership?.role === 'ADMIN' ||
		comment.author_membership_id === session.membership?.membership_id;

	async function send(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const params = { path: { id: taskId } };
			const comment = { content, mentions: mentioned(content, chosen) };
			await body(api.POST('/v1/tasks/{id}/comments', { params, body: comment }));
			rest();
			content = '';
			chosen = [];
			typed = null;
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
				placeholder={t('Escribe un comentario. Usa @ para mencionar.')}
				bind:value={content}
				bind:this={field}
				oninput={write}
				onkeydown={(event) => {
					if (event.key === 'Escape') typed = null;
				}}
				required
				maxlength="5000"
				rows="3"></textarea>
			{#if suggested.length > 0}
				<div class="people" role="group" aria-label={t('Mencionar a')}>
					{#each suggested as person (person.id)}
						<button type="button" class="btn btn-secondary btn-sm" onclick={() => mention(person)}>
							{person.name}
						</button>
					{/each}
				</div>
			{/if}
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

	form > button {
		align-self: flex-start;
	}

	.people {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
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
