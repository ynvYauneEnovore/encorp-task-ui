<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import TenantFields from './TenantFields.svelte';

	let name = $state('');
	let subdomain = $state('');
	const action = new Action();

	async function create(event: SubmitEvent) {
		event.preventDefault();
		await action.run(async () => {
			const { data } = await body(api.POST('/v1/tenants', { body: { name, subdomain } }));
			await session.refresh();
			session.choose(data.id);
			await goto(resolve('/(panel)'));
			await invalidateAll();
		});
	}
</script>

<form class="form" onsubmit={create}>
	<TenantFields bind:name bind:subdomain />
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	<button class="btn btn-primary" disabled={action.running}>
		{action.running ? t('Creando…') : t('Crear organización')}
	</button>
</form>
