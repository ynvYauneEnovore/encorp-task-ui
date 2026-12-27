<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { webLocales } from '#lib/posts.ts';
	import { session } from '#lib/session.svelte.ts';
	import { messageStatuses, type MessageStatus } from '#lib/website.ts';
	import MessageReply from './MessageReply.svelte';
	import SentEmails from './SentEmails.svelte';

	interface Props {
		message: Schemas['Message'];
		team: Schemas['Teammate'][];
		sent: Schemas['SentEmail'][];
	}

	let { message, team, sent }: Props = $props();

	const action = new Action();
	const saved = $derived(message.internal_notes ?? '');
	let notes = $derived(saved);
	const editable = $derived(session.can('web:write'));

	const patch = (change: Schemas['MessagePatch']) =>
		action.run(async () => {
			const params = { path: { id: message.id } };
			await body(api.PATCH('/v1/web/messages/{id}', { params, body: change }));
			await invalidateAll();
		});

	/** Abrirlo es leerlo, si quien lo abre puede atenderlo. */
	$effect(() => {
		if (editable && message.status === 'new') void patch({ status: 'read' });
	});
</script>

<div class="columns">
	<div class="main">
		<section class="card card-body">
			<h2 class="section-title">{message.name}</h2>
			<p class="text-muted">
				{moment(message.created_at)} · {webLocales[message.locale]}
				{#if message.source_page}· {message.source_page}{/if}
			</p>
			<p class="text">{message.message ?? t('No escribió ningún texto.')}</p>
			<dl>
				{#if message.email}
					<div>
						<dt>{t('Correo')}</dt>
						<dd><a href="mailto:{message.email}">{message.email}</a></dd>
					</div>
				{/if}
				{#if message.phone}
					<div>
						<dt>{t('Teléfono')}</dt>
						<dd><a href="tel:{message.phone.replace(/[^+\d]/g, '')}">{message.phone}</a></dd>
					</div>
				{/if}
				{#if message.company}
					<div>
						<dt>{t('Empresa')}</dt>
						<dd>{message.company}</dd>
					</div>
				{/if}
				{#if message.service}
					<div>
						<dt>{t('Servicio')}</dt>
						<dd>{message.service}</dd>
					</div>
				{/if}
				{#if message.replied_at}
					<div>
						<dt>{t('Respondido')}</dt>
						<dd>{moment(message.replied_at)}</dd>
					</div>
				{/if}
			</dl>
			{#if message.opened_whatsapp}
				<p class="text-secondary">{t('También abrió WhatsApp desde el sitio.')}</p>
			{/if}
		</section>
		{#if editable}
			{#if message.email}
				<MessageReply {message} />
			{:else}
				<p class="text-secondary">{t('No dejó un correo: respóndele por teléfono.')}</p>
			{/if}
		{/if}
		{#if sent.length > 0}
			<section class="card">
				<header class="card-header"><h2 class="card-title">{t('Correos enviados')}</h2></header>
				<SentEmails emails={sent} />
			</section>
		{/if}
	</div>

	<fieldset class="card card-body form" disabled={!editable || action.running}>
		<legend class="sr-only">{t('Seguimiento')}</legend>
		<label class="field">
			<span class="field-label">{t('Estado')}</span>
			<select
				class="select"
				value={message.status}
				onchange={({ currentTarget }) => patch({ status: currentTarget.value as MessageStatus })}
			>
				{#each Object.entries(messageStatuses()) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		</label>
		<label class="field">
			<span class="field-label">{t('A cargo de')}</span>
			<select
				class="select"
				value={message.assigned_to ?? ''}
				onchange={({ currentTarget }) => patch({ assigned_to: currentTarget.value || null })}
			>
				<option value="">{t('Nadie')}</option>
				{#each team as { id, full_name } (id)}<option value={id}>{full_name}</option>{/each}
				{#if message.assigned_to && !team.some(({ id }) => id === message.assigned_to)}
					<option value={message.assigned_to}>{message.assigned_name}</option>
				{/if}
			</select>
		</label>
		<label class="field">
			<span class="field-label">{t('Notas internas')}</span>
			<textarea class="textarea" bind:value={notes} rows="5" maxlength="5000"></textarea>
		</label>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		{#if editable}
			<button
				class="btn btn-secondary"
				type="button"
				disabled={notes === saved}
				onclick={() => patch({ internal_notes: notes || null })}
			>
				{t('Guardar notas')}
			</button>
		{/if}
	</fieldset>
</div>

<style>
	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 280px;
		align-items: start;
		gap: var(--space-5);
	}

	.main {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.main .card-body {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
		gap: var(--space-3);
		font-size: 0.8125rem;
	}

	dt {
		color: var(--text-muted);
	}

	dd {
		overflow-wrap: anywhere;
	}

	dd a:hover {
		text-decoration: underline;
	}

	@media (max-width: 1000px) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
