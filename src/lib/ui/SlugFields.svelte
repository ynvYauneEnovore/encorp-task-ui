<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';
	import { followSlug } from '#lib/posts.ts';

	let {
		name = $bindable(),
		slug = $bindable(),
		maxlength
	}: { name: string; slug: string; maxlength: number } = $props();
</script>

<label class="field">
	<span class="field-label">{t('Nombre')}</span>
	<input
		class="input"
		value={name}
		oninput={({ currentTarget }) => {
			slug = followSlug(slug, name, currentTarget.value);
			name = currentTarget.value;
		}}
		required
		{maxlength}
	/>
</label>
<label class="field">
	<span class="field-label">{t('Enlace')}</span>
	<input
		class="input mono"
		bind:value={slug}
		required
		{maxlength}
		pattern="[a-z0-9]+(-[a-z0-9]+)*"
		title={t('Solo minúsculas sin tildes, números y guiones.')}
	/>
</label>
