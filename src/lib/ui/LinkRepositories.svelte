<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Dialog from './Dialog.svelte';

	let { projectId, onclose }: { projectId: string; onclose: () => void } = $props();

	const available = body(api.GET('/v1/github/repositories')).then(({ data }) => data);
	let query = $state('');
	let chosen = $state<string[]>([]);
	const action = new Action();

	const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());

	async function link(event: SubmitEvent) {
		event.preventDefault();
		const linked = await action.run(async () => {
			const params = { path: { id: projectId } };
			await body(
				api.POST('/v1/projects/{id}/repositories', { params, body: { full_names: chosen } })
			);
			await invalidateAll();
		});
		if (linked) onclose();
	}
</script>

<Dialog title={t('Vincular repositorios')} {onclose}>
	{#await available}
		<p class="text-muted" role="status">{t('Consultando GitHub…')}</p>
	{:then repositories}
		<form class="form" onsubmit={link}>
			<input
				class="input"
				type="search"
				aria-label={t('Buscar repositorio')}
				placeholder={t('Buscar repositorio')}
				bind:value={query}
			/>
			<ul>
				{#each repositories.filter( ({ full_name }) => matches(full_name) ) as repository (repository.full_name)}
					<li>
						<label class="checkbox-row">
							<input
								type="checkbox"
								value={repository.full_name}
								bind:group={chosen}
								disabled={!!repository.linked_project_id}
							/>
							{repository.full_name}
							{#if repository.linked_project_id}
								<span class="badge">{t('Ya vinculado')}</span>
							{:else if repository.private}
								<span class="badge">{t('Privado')}</span>
							{/if}
						</label>
					</li>
				{:else}
					<li class="text-muted">{t('Ningún repositorio coincide.')}</li>
				{/each}
			</ul>
			{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
			<button class="btn btn-primary" disabled={action.running || chosen.length === 0}>
				{t('Vincular {count}', { count: chosen.length })}
			</button>
		</form>
	{:catch error}
		<p class="alert alert-danger" role="alert">{error.message}</p>
	{/await}
</Dialog>

<style>
	ul {
		max-height: 45dvh;
		overflow-y: auto;
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		padding: var(--space-2) 0;
		overflow-wrap: anywhere;
	}
</style>
