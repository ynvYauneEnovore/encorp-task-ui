<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { day, t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import Dialog from '#lib/ui/Dialog.svelte';
	import NewTenant from '#lib/ui/NewTenant.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import TenantFields from '#lib/ui/TenantFields.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Vuelven a los valores guardados cada vez que se leen de la API.
	let name = $derived(data.current?.name ?? '');
	let subdomain = $derived(data.current?.subdomain ?? '');
	let creating = $state(false);
	const saving = new Action();
	const removing = new Action();

	async function reload() {
		await session.refresh();
		await invalidateAll();
	}

	async function save(event: SubmitEvent) {
		event.preventDefault();
		await saving.run(async () => {
			await body(api.PATCH('/v1/tenant', { body: { name, subdomain } }));
			await reload();
		});
	}

	async function remove(tenant: Schemas['Tenant']) {
		const question = t('¿Eliminar {name}? Nadie podrá entrar a sus proyectos ni tareas.', {
			name: tenant.name
		});
		if (!confirm(question)) return;
		await removing.run(async () => {
			await body(api.DELETE('/v1/tenants/{id}', { params: { path: { id: tenant.id } } }));
			await reload();
		});
	}
</script>

<div class="page">
	<PageHeader title={t('Organización')}>
		{#if data.all}
			<button class="btn btn-primary" onclick={() => (creating = true)}>
				<Plus size={16} />{t('Crear organización')}
			</button>
		{/if}
	</PageHeader>

	{#if data.current}
		<form class="card card-body form" onsubmit={save}>
			<TenantFields bind:name bind:subdomain />
			{#if saving.failure}<p class="alert alert-danger" role="alert">{saving.failure}</p>{/if}
			<button
				class="btn btn-primary"
				disabled={saving.running ||
					(name === data.current.name && subdomain === data.current.subdomain)}
			>
				{saving.running ? t('Guardando…') : t('Guardar')}
			</button>
		</form>
	{/if}

	{#if data.all}
		<h2 class="section-title">
			{t('Todas las organizaciones')} <span class="count">{data.all.meta.total}</span>
		</h2>
		{#if removing.failure}<p class="alert alert-danger" role="alert">{removing.failure}</p>{/if}
		<div class="card table-wrap">
			<table class="table">
				<thead>
					<tr>
						<th>{t('Nombre')}</th>
						<th>{t('Subdominio')}</th>
						<th>{t('Desde')}</th>
						<th class="col-actions"><span class="sr-only">{t('Acciones')}</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.all.data as tenant (tenant.id)}
						<tr>
							<td class="cell-strong">{tenant.name}</td>
							<td class="mono">{tenant.subdomain}</td>
							<td>{day(tenant.created_at)}</td>
							<td class="col-actions">
								<button
									class="btn btn-ghost btn-sm"
									disabled={removing.running}
									onclick={() => remove(tenant)}
								>
									{t('Eliminar')}<span class="sr-only">{tenant.name}</span>
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<Pagination meta={data.all.meta} />
	{/if}
</div>

{#if creating}
	<Dialog title={t('Crear organización')} onclose={() => (creating = false)}><NewTenant /></Dialog>
{/if}

<style>
	form {
		max-width: 520px;
	}

	form button {
		justify-self: start;
		align-self: flex-start;
	}
</style>
