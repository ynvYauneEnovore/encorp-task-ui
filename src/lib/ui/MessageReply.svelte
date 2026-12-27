<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';

	let { message }: { message: Schemas['Message'] } = $props();

	let subject = $state('');
	let content = $state('');
	let sent = $state(false);
	const action = new Action();

	async function send(event: SubmitEvent) {
		event.preventDefault();
		sent = false;
		await action.run(async () => {
			const params = { path: { id: message.id } };
			await body(api.POST('/v1/web/messages/{id}/reply', { params, body: { subject, content } }));
			subject = '';
			content = '';
			sent = true;
			await invalidateAll();
		});
	}
</script>

<form class="card card-body form" onsubmit={send}>
	<h2 class="card-title">{t('Responder por correo')}</h2>
	<label class="field">
		<span class="field-label">{t('Asunto')}</span>
		<input class="input" bind:value={subject} required maxlength="150" />
	</label>
	<label class="field">
		<span class="field-label">{t('Respuesta')}</span>
		<textarea class="textarea" bind:value={content} rows="6" required maxlength="5000"></textarea>
	</label>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#if sent}
		<p class="alert alert-success" role="status">
			{t('Respuesta enviada a {email}.', { email: message.email ?? '' })}
		</p>
	{/if}
	<div>
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Enviando…') : t('Enviar respuesta')}
		</button>
	</div>
</form>
