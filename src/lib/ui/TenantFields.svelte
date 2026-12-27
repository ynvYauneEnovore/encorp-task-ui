<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';

	let { name = $bindable(), subdomain = $bindable() }: { name: string; subdomain: string } =
		$props();
</script>

<label class="field">
	<span class="field-label">{t('Nombre')}</span>
	<input class="input" bind:value={name} required maxlength="150" />
</label>
<label class="field">
	<span class="field-label">{t('Subdominio')}</span>
	<input
		class="input"
		bind:value={subdomain}
		required
		pattern="[a-z0-9\-]+"
		title={t('Solo minúsculas, números y guiones.')}
		autocapitalize="none"
	/>
	<span class="field-hint">{t('Solo minúsculas, números y guiones.')}</span>
</label>
