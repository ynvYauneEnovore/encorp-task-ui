<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';

	let name = $state('');
	let subdomain = $state('');
	let sending = $state(false);
	let failure = $state('');

	async function create(event: SubmitEvent) {
		event.preventDefault();
		sending = true;
		failure = '';
		try {
			const { data } = await body(api.POST('/v1/tenants', { body: { name, subdomain } }));
			await session.refresh();
			session.choose(data.id);
			await invalidateAll();
		} catch (error) {
			failure = (error as Error).message;
		} finally {
			sending = false;
		}
	}
</script>

<form class="card card-body form" onsubmit={create}>
	<div>
		<h2 class="card-title">{t('Crea tu primera organización')}</h2>
		<p class="card-subtitle">
			{t('Las tareas y los proyectos se guardan dentro de una organización.')}
		</p>
	</div>
	<label class="field">
		<span class="field-label">{t('Nombre')}</span>
		<input class="input" bind:value={name} required maxlength="120" autocomplete="organization" />
	</label>
	<label class="field">
		<span class="field-label">{t('Subdominio')}</span>
		<input
			class="input"
			bind:value={subdomain}
			required
			pattern="[a-z0-9\-]+"
			autocapitalize="none"
		/>
		<span class="field-hint">{t('Solo minúsculas, números y guiones.')}</span>
	</label>
	{#if failure}<p class="alert alert-danger" role="alert">{failure}</p>{/if}
	<button class="btn btn-primary" disabled={sending}>
		{sending ? t('Creando…') : t('Crear organización')}
	</button>
</form>

<style>
	form {
		width: 100%;
		max-width: 420px;
	}
</style>
