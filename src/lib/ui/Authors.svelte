<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import AuthorForm from './AuthorForm.svelte';
	import CatalogRow from './CatalogRow.svelte';
	import Notice from './Notice.svelte';

	type Author = Schemas['Author'];

	let { authors, team }: { authors: Author[]; team: Schemas['Teammate'][] } = $props();

	/** `null`: formulario cerrado; vacío: uno nuevo. */
	let editing = $state.raw<Partial<Author> | null>(null);
	const action = new Action();
	const editable = $derived(session.can('web:write'));

	function remove({ id, name }: Author) {
		if (!confirm(t('¿Eliminar {name}?', { name }))) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/web/authors/{id}', { params: { path: { id } } }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{t('Autores')}</h2>
		{#if editable}
			<button
				class="btn btn-secondary btn-sm"
				aria-label={t('Agregar en {name}', { name: t('Autores') })}
				onclick={() => (editing = {})}
			>
				<Plus size={14} />{t('Agregar')}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	<ul>
		{#each authors as author (author.id)}
			<CatalogRow
				name={author.name}
				detail={author.role_title}
				posts={author.posts}
				{editable}
				disabled={action.running}
				onedit={() => (editing = author)}
				onremove={() => remove(author)}
			/>
		{/each}
	</ul>
	{#if authors.length === 0}<Notice text={t('Aún no hay nada aquí.')} />{/if}
</section>

{#if editing}<AuthorForm author={editing} {team} onclose={() => (editing = null)} />{/if}

<style>
	ul {
		list-style: none;
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}
</style>
