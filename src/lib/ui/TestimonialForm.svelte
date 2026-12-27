<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { webLocales, type WebLocale } from '#lib/posts.ts';
	import { upload } from '#lib/upload.ts';
	import Dialog from './Dialog.svelte';

	interface Props {
		/** Sin él, crea uno nuevo. */
		testimonial?: Schemas['Testimonial'];
		onclose: () => void;
	}

	let { testimonial, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	const initial = testimonial;
	let name = $state(initial?.author_name ?? '');
	let company = $state(initial?.company ?? '');
	let location = $state(initial?.location ?? '');
	let project = $state(initial?.project_slug ?? '');
	let rating = $state(String(initial?.rating ?? ''));
	let published = $state(initial?.status === 'published');
	let quotes = $state<{ locale: WebLocale; quote: string; author_role: string }[]>(
		initial?.translations.map(({ locale, quote, author_role }) => ({
			locale,
			quote,
			author_role: author_role ?? ''
		})) ?? [{ locale: 'es', quote: '', author_role: '' }]
	);
	let photo = $state.raw<File>();
	let dropPhoto = $state(false);
	/** Uno nuevo ya creado cuya foto falló: reintentar no debe duplicarlo. */
	let id = initial?.id;
	const action = new Action();

	const missing = $derived(
		(Object.keys(webLocales) as WebLocale[]).filter(
			(locale) => !quotes.some((entry) => entry.locale === locale)
		)
	);

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const content = {
			author_name: name,
			company: company || null,
			location: location || null,
			project_slug: project || null,
			rating: rating ? Number(rating) : null,
			status: published ? ('published' as const) : ('draft' as const),
			translations: quotes
		};
		const saved = await action.run(async () => {
			if (id) {
				await body(
					api.PUT('/v1/web/testimonials/{id}', { params: { path: { id } }, body: content })
				);
			} else {
				id = (await body(api.POST('/v1/web/testimonials', { body: content }))).data.id;
			}
			const params = { path: { id } };
			if (photo) {
				await body(api.PUT('/v1/web/testimonials/{id}/photo', { params, ...upload(photo) }));
			} else if (dropPhoto) {
				await body(api.DELETE('/v1/web/testimonials/{id}/photo', { params }));
			}
		});
		await invalidateAll();
		if (saved) onclose();
	}
</script>

<Dialog title={initial ? t('Editar testimonio') : t('Agregar testimonio')} {onclose}>
	<form class="form" onsubmit={save}>
		<label class="field">
			<span class="field-label">{t('Nombre')}</span>
			<input class="input" bind:value={name} required maxlength="120" />
		</label>
		<div class="form-grid">
			<label class="field">
				<span class="field-label">{t('Empresa')}</span>
				<input class="input" bind:value={company} maxlength="160" />
			</label>
			<label class="field">
				<span class="field-label">{t('Lugar')}</span>
				<input class="input" bind:value={location} maxlength="120" />
			</label>
			<label class="field">
				<span class="field-label">{t('Puntuación')}</span>
				<select class="select" bind:value={rating}>
					<option value="">{t('Sin puntuación')}</option>
					{#each ['5', '4', '3', '2', '1'] as stars (stars)}
						<option value={stars}>{'★'.repeat(Number(stars))}</option>
					{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Proyecto en el sitio')}</span>
				<input
					class="input mono"
					bind:value={project}
					maxlength="160"
					pattern="[a-z0-9]+(-[a-z0-9]+)*"
					title={t('Solo minúsculas sin tildes, números y guiones.')}
				/>
			</label>
		</div>
		{#each quotes as entry, index (entry.locale)}
			<fieldset>
				<legend class="field-label">{webLocales[entry.locale]}</legend>
				<textarea
					class="textarea"
					aria-label={t('Testimonio en {language}', { language: webLocales[entry.locale] })}
					bind:value={entry.quote}
					rows="3"
					required
					maxlength="600"></textarea>
				<input
					class="input"
					aria-label={t('Cargo en {language}', { language: webLocales[entry.locale] })}
					placeholder={t('Cargo')}
					bind:value={entry.author_role}
					maxlength="120"
				/>
				{#if entry.locale !== 'es'}
					<button
						class="btn btn-ghost btn-sm"
						type="button"
						onclick={() => quotes.splice(index, 1)}
					>
						{t('Quitar idioma')}
					</button>
				{/if}
			</fieldset>
		{/each}
		{#if missing.length > 0}
			<select
				class="select"
				aria-label={t('Agregar idioma')}
				value=""
				onchange={({ currentTarget }) => {
					quotes.push({ locale: currentTarget.value as WebLocale, quote: '', author_role: '' });
					currentTarget.value = '';
				}}
			>
				<option value="" disabled>{t('Agregar idioma')}</option>
				{#each missing as locale (locale)}
					<option value={locale}>{webLocales[locale]}</option>
				{/each}
			</select>
		{/if}
		<label class="field">
			<span class="field-label">{t('Foto')}</span>
			<input
				class="input"
				type="file"
				accept="image/png,image/jpeg,image/webp"
				onchange={({ currentTarget }) => (photo = currentTarget.files?.[0])}
			/>
			<span class="field-hint">{t('PNG, JPG o WebP de hasta 2 MB.')}</span>
		</label>
		{#if initial?.avatar_url && !photo}
			<label class="checkbox-row">
				<input type="checkbox" bind:checked={dropPhoto} />{t('Quitar la foto actual')}
			</label>
		{/if}
		<label class="checkbox-row">
			<input type="checkbox" bind:checked={published} />{t('Publicado en el sitio')}
		</label>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>

<style>
	fieldset {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		border: 0;
	}
</style>
