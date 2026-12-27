<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { extraPermissions, roles, type Role } from '#lib/roles.ts';
	import { session } from '#lib/session.svelte.ts';
	import Dialog from './Dialog.svelte';

	/** Sin `member`, agrega a una persona nueva. */
	let { member, onclose }: { member?: Schemas['Member']; onclose: () => void } = $props();

	// El diálogo se crea de nuevo cada vez que se abre: estos valores solo son el inicio.
	/* svelte-ignore state_referenced_locally */
	const initial = member;
	let email = $state('');
	let role = $state<Role>(initial?.role ?? 'USER');
	let extra = $state(initial?.extra_permissions ?? []);
	let active = $state(initial?.is_active ?? true);

	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		// Quien administra ya tiene todos los permisos.
		const extra_permissions = role === 'ADMIN' ? [] : extra;
		const saved = await action.run(async () => {
			if (initial) {
				const params = { path: { id: initial.id } };
				const changes = { role, extra_permissions, is_active: active };
				await body(api.PATCH('/v1/members/{id}', { params, body: changes }));
			} else {
				await body(api.POST('/v1/members', { body: { email, role, extra_permissions } }));
			}
			if (initial?.staff_id === session.me?.staff.id) await session.refresh();
			await invalidateAll();
		});
		if (saved) onclose();
	}
</script>

<Dialog title={initial ? initial.full_name : t('Agregar persona')} {onclose}>
	<form class="form" onsubmit={save}>
		{#if !initial}
			<label class="field">
				<span class="field-label">{t('Correo')}</span>
				<input class="input" type="email" bind:value={email} required />
				<span class="field-hint">
					{t('La persona debe haber iniciado sesión al menos una vez.')}
				</span>
			</label>
		{/if}

		<label class="field">
			<span class="field-label">{t('Rol')}</span>
			<select class="select" bind:value={role}>
				{#each Object.entries(roles()) as [value, { label }] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
			<span class="field-hint">{roles()[role].hint}</span>
		</label>

		{#if role !== 'ADMIN'}
			<fieldset>
				<legend class="field-label">{t('Permisos adicionales a los de su rol')}</legend>
				{#each extraPermissions() as [value, label] (value)}
					<label class="checkbox-row">
						<input type="checkbox" {value} bind:group={extra} />{label}
					</label>
				{/each}
			</fieldset>
		{/if}

		{#if initial}
			<label class="checkbox-row">
				<input type="checkbox" bind:checked={active} />{t('Puede entrar a la organización')}
			</label>
		{/if}

		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>

<style>
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: var(--space-2);
		border: 0;
	}

	legend {
		margin-bottom: var(--space-2);
	}
</style>
