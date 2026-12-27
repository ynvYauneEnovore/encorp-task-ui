<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { X } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { roles } from '#lib/roles.ts';
	import Avatar from './Avatar.svelte';
	import Notice from './Notice.svelte';

	interface Props {
		projectId: string;
		team: Schemas['ProjectMember'][];
		/** Personas que se pueden sumar; vacío si no hay permiso para cambiar el equipo. */
		candidates: Schemas['Member'][];
		editable: boolean;
	}

	let { projectId, team, candidates, editable }: Props = $props();

	const action = new Action();
	const available = $derived(
		candidates.filter(({ id }) => !team.some(({ membership_id }) => membership_id === id))
	);

	const params = (membership_id: string) => ({ path: { id: projectId, membership_id } });

	function add(membershipId: string) {
		return action.run(async () => {
			const path = '/v1/projects/{id}/members/{membership_id}';
			await body(api.PUT(path, { params: params(membershipId) }));
			await invalidateAll();
		});
	}

	function remove(membershipId: string) {
		return action.run(async () => {
			const path = '/v1/projects/{id}/members/{membership_id}';
			await body(api.DELETE(path, { params: params(membershipId) }));
			await invalidateAll();
		});
	}
</script>

<section class="card">
	<header class="card-header">
		<h2 class="card-title">{t('Equipo')}</h2>
		{#if editable && available.length > 0}
			<select
				class="select"
				aria-label={t('Agregar al equipo')}
				disabled={action.running}
				value=""
				onchange={({ currentTarget }) => {
					const { value } = currentTarget;
					currentTarget.value = '';
					void add(value);
				}}
			>
				<option value="" disabled>{t('Agregar al equipo')}</option>
				{#each available as { id, full_name } (id)}<option value={id}>{full_name}</option>{/each}
			</select>
		{/if}
	</header>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	<ul>
		{#each team as member (member.membership_id)}
			<li>
				<Avatar name={member.full_name} src={member.avatar_url} size={28} />
				<span class="name truncate">{member.full_name}</span>
				<span class="text-muted">{roles()[member.role].label}</span>
				{#if editable}
					<button
						class="btn btn-ghost btn-icon"
						aria-label={t('Quitar a {name}', { name: member.full_name })}
						disabled={action.running}
						onclick={() => remove(member.membership_id)}
					>
						<X size={15} />
					</button>
				{/if}
			</li>
		{:else}
			<li class="empty">
				<Notice
					text={t('Los administradores y encargados ven el proyecto sin estar en el equipo.')}
				/>
			</li>
		{/each}
	</ul>
</section>

<style>
	select {
		width: auto;
	}

	ul {
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 48px;
		padding: var(--space-1) var(--space-5);
		font-size: 0.8125rem;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	.empty {
		justify-content: center;
	}

	.name {
		flex: 1;
		font-weight: 500;
	}

	.alert {
		margin: var(--space-3) var(--space-5);
	}
</style>
