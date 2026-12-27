<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import PostEditor from '#lib/ui/PostEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title={t('Escribir artículo')} />
	{#if data.options.authors.length > 0}
		<PostEditor options={data.options} />
	{:else}
		<div class="card">
			<Notice text={t('Un artículo necesita un autor. Crea el primero.')}>
				<a class="btn btn-primary" href={resolve('/(panel)/web/catalog')}>
					{t('Autores y temas')}
				</a>
			</Notice>
		</div>
	{/if}
</div>
