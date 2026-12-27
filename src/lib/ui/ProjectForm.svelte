<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { projectStatuses, suggestKey, type Project } from '#lib/projects.ts';
	import Dialog from './Dialog.svelte';

	/** Sin `project`, crea uno nuevo. */
	let { project, onclose }: { project?: Project; onclose: () => void } = $props();

	/* svelte-ignore state_referenced_locally */
	const initial = project;
	let name = $state(initial?.name ?? '');
	// Sigue al nombre hasta que alguien la escribe.
	let typedKey = $state(initial?.key_code ?? null);
	const keyCode = $derived(typedKey ?? suggestKey(name));
	let status = $state(initial?.status ?? 'ACTIVE');
	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const saved = await action.run(async () => {
			if (initial) {
				const params = { path: { id: initial.id } };
				const changes = { name, key_code: keyCode, status };
				await body(api.PATCH('/v1/projects/{id}', { params, body: changes }));
				await invalidateAll();
			} else {
				const { data } = await body(
					api.POST('/v1/projects', { body: { name, key_code: keyCode } })
				);
				await goto(resolve('/(panel)/projects/[id]', { id: data.id }));
			}
		});
		if (saved) onclose();
	}
</script>

<Dialog title={initial ? t('Editar proyecto') : t('Crear proyecto')} {onclose}>
	<form class="form" onsubmit={save}>
		<label class="field">
			<span class="field-label">{t('Nombre')}</span>
			<input class="input" bind:value={name} required maxlength="150" />
		</label>
		<label class="field">
			<span class="field-label">{t('Clave')}</span>
			<input
				class="input"
				bind:value={() => keyCode, (value) => (typedKey = value)}
				required
				maxlength="20"
				autocapitalize="characters"
			/>
			<span class="field-hint">
				{t('Numera sus tareas: {example}.', { example: `${keyCode.toUpperCase() || 'WEB'}-12` })}
			</span>
		</label>
		{#if initial}
			<label class="field">
				<span class="field-label">{t('Estado')}</span>
				<select class="select" bind:value={status}>
					{#each Object.entries(projectStatuses()) as [value, { label }] (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
		{/if}
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>
