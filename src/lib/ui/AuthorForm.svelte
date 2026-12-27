<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Dialog from './Dialog.svelte';
	import SlugFields from './SlugFields.svelte';

	interface Props {
		/** Sin `id`, crea uno nuevo. */
		author: Partial<Schemas['Author']>;
		team: Schemas['Teammate'][];
		onclose: () => void;
	}

	let { author, team, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	const initial = author;
	let name = $state(initial.name ?? '');
	let slug = $state(initial.slug ?? '');
	let role = $state(initial.role_title ?? '');
	let bio = $state(initial.bio ?? '');
	let photo = $state(initial.avatar_url ?? '');
	let staff = $state(initial.staff_id ?? '');
	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const content = {
			name,
			slug,
			role_title: role || null,
			bio: bio || null,
			avatar_url: photo || null,
			staff_id: staff || null
		};
		const saved = await action.run(async () => {
			if (initial.id) {
				const params = { path: { id: initial.id } };
				await body(api.PUT('/v1/web/authors/{id}', { params, body: content }));
			} else {
				await body(api.POST('/v1/web/authors', { body: content }));
			}
			await invalidateAll();
		});
		if (saved) onclose();
	}
</script>

<Dialog title={initial.id ? t('Editar autor') : t('Agregar autor')} {onclose}>
	<form class="form" onsubmit={save}>
		<SlugFields bind:name bind:slug maxlength={120} />
		<label class="field">
			<span class="field-label">{t('Cargo')}</span>
			<input class="input" bind:value={role} maxlength="120" />
		</label>
		<label class="field">
			<span class="field-label">{t('Sobre esta persona')}</span>
			<textarea class="textarea" bind:value={bio} rows="3" maxlength="2000"></textarea>
		</label>
		<label class="field">
			<span class="field-label">{t('Enlace de su foto')}</span>
			<input
				class="input"
				type="url"
				bind:value={photo}
				placeholder="https://"
				pattern="https://.+"
			/>
		</label>
		<label class="field">
			<span class="field-label">{t('Persona del equipo')}</span>
			<select class="select" bind:value={staff}>
				<option value="">{t('Nadie')}</option>
				{#each team as { id, full_name } (id)}<option value={id}>{full_name}</option>{/each}
			</select>
		</label>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>
