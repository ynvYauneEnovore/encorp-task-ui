<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Pagination from '#lib/ui/Pagination.svelte';
	import SentEmails from '#lib/ui/SentEmails.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const applied = $derived(data.q ?? '');
	let query = $derived(applied);

	function search(event: SubmitEvent) {
		event.preventDefault();
		const filters = new URLSearchParams(query.trim() ? { q: query.trim() } : {});
		void goto(resolve(`/(panel)/web/emails?${filters}`), { reset: false });
	}
</script>

<div class="page">
	<PageHeader title={t('Correos enviados')}>
		<a class="btn btn-secondary" href={resolve('/(panel)/web/messages')}>{t('Ver mensajes')}</a>
	</PageHeader>
	<form class="toolbar" role="search" onsubmit={search}>
		<input
			class="input"
			type="search"
			aria-label={t('Buscar correos')}
			placeholder={t('Buscar correos')}
			bind:value={query}
		/>
	</form>
	<div class="card">
		<SentEmails emails={data.list.data} />
		{#if data.list.data.length === 0}
			<Notice text={data.q ? t('Ningún correo coincide.') : t('Aún no se envió ningún correo.')} />
		{/if}
	</div>
	<Pagination meta={data.list.meta} />
</div>

<style>
	input {
		max-width: 320px;
	}

	.card {
		overflow: hidden;
	}
</style>
