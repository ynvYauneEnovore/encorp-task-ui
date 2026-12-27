<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Dialog from './Dialog.svelte';
	import SlugFields from './SlugFields.svelte';

	interface Props {
		kind: Schemas['Taxonomy'];
		/** Sin `id`, crea uno nuevo. */
		term: Partial<Schemas['TermRow']>;
		onclose: () => void;
	}

	let { kind, term, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	const { id } = term;
	/* svelte-ignore state_referenced_locally */
	let name = $state(term.name ?? '');
	/* svelte-ignore state_referenced_locally */
	let slug = $state(term.slug ?? '');
	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const content = { name, slug };
		const saved = await action.run(async () => {
			if (id) {
				const params = { path: { kind, id } };
				await body(api.PUT('/v1/web/taxonomies/{kind}/{id}', { params, body: content }));
			} else {
				const params = { path: { kind } };
				await body(api.POST('/v1/web/taxonomies/{kind}', { params, body: content }));
			}
			await invalidateAll();
		});
		if (saved) onclose();
	}
</script>

<Dialog title={id ? t('Editar') : t('Agregar')} {onclose}>
	<form class="form" onsubmit={save}>
		<SlugFields bind:name bind:slug maxlength={120} />
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>
