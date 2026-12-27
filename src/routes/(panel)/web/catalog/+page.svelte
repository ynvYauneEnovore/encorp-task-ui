<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Authors from '#lib/ui/Authors.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Terms from '#lib/ui/Terms.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="page">
	<PageHeader title={t('Autores y temas')}>
		<a class="btn btn-secondary" href={resolve('/(panel)/web/posts')}>{t('Ver artículos')}</a>
	</PageHeader>
	<div class="columns">
		<Authors authors={data.authors} team={data.team} />
		<Terms kind="categories" title={t('Categorías')} terms={data.categories} />
		<Terms kind="tags" title={t('Etiquetas')} terms={data.tags} />
	</div>
</div>

<style>
	.columns {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
		align-items: start;
		gap: var(--space-5);
	}
</style>
