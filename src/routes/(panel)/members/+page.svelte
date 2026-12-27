<script lang="ts">
	import { UserPlus } from '@lucide/svelte';
	import type { Schemas } from '#lib/api/client.ts';
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import { roles } from '#lib/roles.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import MemberForm from '#lib/ui/MemberForm.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let adding = $state(false);
	let editing = $state<Schemas['Member'] | null>(null);
	const manages = $derived(session.can('membership:manage'));
</script>

<div class="page">
	<PageHeader title={t('Personas')}>
		{#if manages}
			<button class="btn btn-primary" onclick={() => (adding = true)}>
				<UserPlus size={16} />{t('Agregar persona')}
			</button>
		{/if}
	</PageHeader>

	<div class="card table-wrap">
		<table class="table">
			<thead>
				<tr>
					<th>{t('Persona')}</th>
					<th>{t('Rol')}</th>
					<th>{t('Desde')}</th>
					{#if manages}<th class="col-actions">
							<span class="sr-only">{t('Acciones')}</span>
						</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each data.members.data as member (member.id)}
					<tr>
						<td>
							<div class="cell-entity">
								<Avatar name={member.full_name} src={member.avatar_url} />
								<div class="entity-text">
									<span class="entity-name">{member.full_name}</span>
									<span class="entity-meta">{member.email}</span>
								</div>
							</div>
						</td>
						<td>
							{roles()[member.role].label}
							{#if member.extra_permissions.length > 0}
								<span class="badge">+{member.extra_permissions.length}</span>
							{/if}
							{#if !member.is_active}<span class="badge badge-danger">{t('Sin acceso')}</span>{/if}
						</td>
						<td>{day(member.created_at)}</td>
						{#if manages}
							<td class="col-actions">
								<button class="btn btn-ghost btn-sm" onclick={() => (editing = member)}>
									{t('Editar')}<span class="sr-only">{member.full_name}</span>
								</button>
							</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<Pagination meta={data.members.meta} />
</div>

{#if adding}<MemberForm onclose={() => (adding = false)} />{/if}
{#if editing}<MemberForm member={editing} onclose={() => (editing = null)} />{/if}
