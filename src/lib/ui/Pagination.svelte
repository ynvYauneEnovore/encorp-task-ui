<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Schemas } from '#lib/api/client.ts';

	let { meta }: { meta: Schemas['PageMeta'] } = $props();

	const last = $derived(Math.max(1, Math.ceil(meta.total / meta.limit)));

	/** Conserva los filtros que ya están en la dirección. */
	function link(number: number): string {
		const url = new URL(page.url.href);
		url.searchParams.set('page', String(number));
		return url.pathname + url.search;
	}
</script>

{#if last > 1}
	<nav aria-label={t('Páginas')}>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- parten de la dirección actual -->
		{#if meta.page > 1}
			<a class="btn btn-secondary btn-sm" href={link(meta.page - 1)}>{t('Anterior')}</a>
		{/if}
		<span>{t('Página {page} de {last}', { page: meta.page, last })}</span>
		{#if meta.page < last}
			<a class="btn btn-secondary btn-sm" href={link(meta.page + 1)}>{t('Siguiente')}</a>
		{/if}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
{/if}

<style>
	nav {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		font-size: 0.8125rem;
		color: var(--text-secondary);
	}
</style>
