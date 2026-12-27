<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Notice from './Notice.svelte';
</script>

<Notice text={page.error?.message ?? ''}>
	{#if page.status === 404}
		<a class="btn btn-secondary" href={resolve('/(panel)')}>{t('Volver al inicio')}</a>
	{:else}
		<button class="btn btn-secondary" onclick={() => location.reload()}>
			{t('Intentar de nuevo')}
		</button>
	{/if}
</Notice>
