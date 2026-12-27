<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Plus, RefreshCw } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { live } from '#lib/live.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import LinkRepositories from './LinkRepositories.svelte';
	import Notice from './Notice.svelte';

	type Repository = Schemas['Repository'];

	let { projectId, repositories }: { projectId: string; repositories: Repository[] } = $props();

	let linking = $state(false);
	let syncing = $state(false);
	let result = $state('');
	const action = new Action();
	const manages = $derived(session.can('integration:manage'));

	/** La importación sigue en la API; su resultado llega en vivo. */
	$effect(() => {
		if (live.joined === 0) return;
		return live.on('github_sync', ({ project_id, inserted, failed }) => {
			if (project_id !== projectId) return;
			syncing = false;
			result = t('Commits importados: {count}.', { count: inserted });
			action.failure = failed
				.map(({ repository, detail }) => `${repository}: ${detail}`)
				.join(' · ');
			void invalidateAll();
		});
	});

	const params = $derived({ path: { id: projectId } });

	async function sync() {
		result = '';
		syncing = live.joined > 0;
		const started = await action.run(() =>
			body(api.POST('/v1/projects/{id}/repositories/sync', { params }))
		);
		if (!started) syncing = false;
		else if (!syncing) result = t('La importación está en marcha.');
	}

	/** Volver a leer devuelve la casilla a su valor si el cambio falla. */
	const setCreates = async ({ id }: Repository, creates_tasks: boolean) => {
		await action.run(() =>
			body(
				api.PATCH('/v1/repositories/{id}', { params: { path: { id } }, body: { creates_tasks } })
			)
		);
		await invalidateAll();
	};

	function unlink({ id, full_name }: Repository) {
		const question = t('¿Desvincular {name}? Se borra su historial importado.', {
			name: full_name
		});
		if (!confirm(question)) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/repositories/{id}', { params: { path: { id } } }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{t('Repositorios')}</h2>
		<div class="actions">
			{#if manages && repositories.length > 0}
				<button class="btn btn-ghost btn-sm" disabled={syncing || action.running} onclick={sync}>
					<RefreshCw size={14} class={syncing ? 'spin' : ''} />
					{syncing ? t('Importando…') : t('Importar')}
				</button>
			{/if}
			{#if session.me?.platform_admin}
				<button class="btn btn-secondary btn-sm" onclick={() => (linking = true)}>
					<Plus size={14} />{t('Vincular')}
				</button>
			{/if}
		</div>
	</header>
	{#if result}<p class="alert alert-success" role="status">{result}</p>{/if}
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#each repositories as repository (repository.id)}
		<article>
			<a href="https://github.com/{repository.full_name}" target="_blank" rel="noreferrer">
				{repository.full_name}
			</a>
			<label class="checkbox-row">
				<input
					type="checkbox"
					checked={repository.creates_tasks}
					disabled={!manages || action.running}
					onchange={({ currentTarget }) => setCreates(repository, currentTarget.checked)}
				/>
				{t('Cada commit crea una tarea')}
			</label>
			{#if manages}
				<button
					class="btn btn-ghost btn-sm"
					disabled={action.running}
					onclick={() => unlink(repository)}
				>
					{t('Desvincular')}
				</button>
			{/if}
		</article>
	{:else}
		<Notice text={t('Los commits de un repositorio vinculado aparecen en sus tareas.')} />
	{/each}
</section>

{#if linking}
	<LinkRepositories {projectId} onclose={() => (linking = false)} />
{/if}

<style>
	.actions {
		display: flex;
		gap: var(--space-2);
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}

	article {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		padding: var(--space-3) var(--space-5);
		font-size: 0.8125rem;
	}

	article + article {
		border-top: 1px solid var(--border-dim);
	}

	a {
		flex: 1 1 180px;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	a:hover {
		text-decoration: underline;
	}
</style>
