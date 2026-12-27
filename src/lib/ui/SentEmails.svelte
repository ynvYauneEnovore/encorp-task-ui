<script lang="ts">
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import Dialog from './Dialog.svelte';

	let { emails }: { emails: Schemas['SentEmail'][] } = $props();

	let open = $state.raw<Schemas['SentEmailDetail'] | null>(null);
	const action = new Action();

	const show = (id: string) =>
		action.run(async () => {
			const params = { path: { id } };
			open = (await body(api.GET('/v1/web/sent-emails/{id}', { params }))).data;
		});
</script>

{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
<ul>
	{#each emails as email (email.id)}
		<li>
			<button onclick={() => show(email.id)}>
				<strong>{email.subject}</strong>
				{#if email.status === 'failed'}
					<span class="badge badge-danger">{t('No se envió')}</span>
				{/if}
				<span class="text-muted">
					{email.to_name} · {email.to_email} · {moment(email.created_at)}
				</span>
			</button>
		</li>
	{/each}
</ul>

{#if open}
	<Dialog title={open.subject} onclose={() => (open = null)}>
		<p class="text-muted">
			{t('De {from} para {to}', { from: open.from_address, to: open.to_email })}
		</p>
		<!-- Aislado: sin guiones ni acceso al panel. -->
		<iframe title={open.subject} sandbox="" srcdoc={open.html}></iframe>
	</Dialog>
{/if}

<style>
	ul {
		list-style: none;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	button {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px var(--space-2);
		width: 100%;
		padding: var(--space-3) var(--space-5);
		border: 0;
		background: none;
		font-size: 0.8125rem;
		text-align: left;
		cursor: pointer;
	}

	button:hover {
		background: var(--bg-surface-hover);
	}

	strong {
		font-weight: 500;
	}

	li span:last-child {
		flex-basis: 100%;
		overflow-wrap: anywhere;
	}

	iframe {
		width: 100%;
		height: 60dvh;
		margin-top: var(--space-3);
		border: 1px solid var(--border-dim);
		border-radius: var(--radius-md);
		background: #fff;
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}
</style>
