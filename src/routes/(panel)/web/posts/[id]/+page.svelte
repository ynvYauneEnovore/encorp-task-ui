<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import PostEditor from '#lib/ui/PostEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(data.post.translations.find(({ locale }) => locale === 'es')?.title);
</script>

<div class="page">
	<PageHeader title={title ?? t('Artículo')} />
	{#key data.post.id}<PostEditor post={data.post} options={data.options} />{/key}
</div>
