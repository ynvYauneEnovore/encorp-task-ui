<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import CatalogRow from './CatalogRow.svelte';
	import Notice from './Notice.svelte';
	import TermForm from './TermForm.svelte';

	type Term = Schemas['TermRow'];

	interface Props {
		kind: Schemas['Taxonomy'];
		title: string;
		terms: Term[];
	}

	let { kind, title, terms }: Props = $props();

	/** `null`: formulario cerrado; vacío: uno nuevo. */
	let editing = $state.raw<Partial<Term> | null>(null);
	const action = new Action();
	const editable = $derived(session.can('web:write'));

	function remove({ id, name }: Term) {
		if (!confirm(t('¿Eliminar {name}?', { name }))) return;
		return action.run(async () => {
			const params = { path: { kind, id } };
			await body(api.DELETE('/v1/web/taxonomies/{kind}/{id}', { params }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{title}</h2>
		{#if editable}
			<button
				class="btn btn-secondary btn-sm"
				aria-label={t('Agregar en {name}', { name: title })}
				onclick={() => (editing = {})}
			>
				<Plus size={14} />{t('Agregar')}
			</button>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	<ul>
		{#each terms as term (term.id)}
			<CatalogRow
				name={term.name}
				posts={term.posts}
				{editable}
				disabled={action.running}
				onedit={() => (editing = term)}
				onremove={() => remove(term)}
			/>
		{/each}
	</ul>
	{#if terms.length === 0}<Notice text={t('Aún no hay nada aquí.')} />{/if}
</section>

{#if editing}<TermForm {kind} term={editing} onclose={() => (editing = null)} />{/if}

<style>
	ul {
		list-style: none;
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}
</style>
