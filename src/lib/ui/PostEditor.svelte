<script lang="ts">
	import { beforeNavigate, goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { PostOptions } from '#lib/post-options.ts';
	import {
		followSlug,
		fromField,
		postStatuses,
		toField,
		webLocales,
		type WebLocale
	} from '#lib/posts.ts';
	import { session } from '#lib/session.svelte.ts';
	import PostCover from './PostCover.svelte';

	/** Sin `post`, crea uno nuevo. */
	let { post, options }: { post?: Schemas['Post']; options: PostOptions } = $props();

	const blank = (locale: WebLocale) => ({
		locale,
		title: '',
		slug: '',
		excerpt: '',
		content_md: '',
		seo_title: '',
		seo_description: ''
	});

	const read = (source: Schemas['Post'] | undefined) => ({
		author_id: source?.author_id ?? options.authors[0]?.id ?? '',
		category_id: source?.category_id ?? '',
		status: source?.status ?? 'draft',
		featured: source?.featured ?? false,
		comments_open: source?.comments_open ?? true,
		published_at: toField(source?.published_at),
		tag_ids: [...(source?.tag_ids ?? [])],
		translations: source?.translations.map((entry) => ({
			locale: entry.locale,
			title: entry.title,
			slug: entry.slug,
			excerpt: entry.excerpt ?? '',
			content_md: entry.content_md ?? '',
			seo_title: entry.seo_title ?? '',
			seo_description: entry.seo_description ?? ''
		})) ?? [blank('es')]
	});

	/* svelte-ignore state_referenced_locally */
	let draft = $state(read(post));
	/* svelte-ignore state_referenced_locally */
	let saved = $state(JSON.stringify(read(post)));
	let current = $state<WebLocale>('es');
	let notice = $state('');
	const action = new Action();

	const changed = $derived(JSON.stringify(draft) !== saved);
	const editable = $derived(session.can('web:write'));
	const text = $derived(
		draft.translations.find(({ locale }) => locale === current) ?? draft.translations[0]
	);
	const missing = $derived(
		(Object.keys(webLocales) as WebLocale[]).filter(
			(locale) => !draft.translations.some((entry) => entry.locale === locale)
		)
	);

	beforeNavigate(({ cancel, type }) => {
		if (!changed) return;
		// Al cerrar la pestaña pregunta el propio navegador.
		if (type === 'leave' || !confirm(t('Hay cambios sin guardar. ¿Salir de todos modos?'))) {
			cancel();
		}
	});

	function addLocale(locale: WebLocale) {
		draft.translations.push(blank(locale));
		current = locale;
	}

	function removeLocale() {
		if (!confirm(t('¿Quitar la versión en {language}?', { language: webLocales[current] }))) return;
		draft.translations = draft.translations.filter(({ locale }) => locale !== current);
		current = 'es';
	}

	async function save(event: SubmitEvent) {
		event.preventDefault();
		notice = '';
		// El navegador solo valida el idioma a la vista.
		const incomplete = draft.translations.find(({ title, slug }) => !title.trim() || !slug.trim());
		if (incomplete) {
			current = incomplete.locale;
			action.failure = t('Falta el título o el enlace en {language}.', {
				language: webLocales[incomplete.locale]
			});
			return;
		}
		await action.run(async () => {
			const content = {
				...draft,
				category_id: draft.category_id || null,
				published_at: fromField(draft.published_at)
			};
			const { data } = post
				? await body(
						api.PUT('/v1/web/posts/{id}', {
							params: { path: { id: post.id } },
							body: content
						})
					)
				: await body(api.POST('/v1/web/posts', { body: content }));
			draft = read(data);
			saved = JSON.stringify(draft);
			notice = t('Guardado.');
			if (post) await invalidateAll();
			else await goto(resolve('/(panel)/web/posts/[id]', { id: data.id }));
		});
	}

	function remove() {
		if (!post || !confirm(t('¿Eliminar este artículo y sus comentarios?'))) return;
		const { id } = post;
		return action.run(async () => {
			await body(api.DELETE('/v1/web/posts/{id}', { params: { path: { id } } }));
			saved = JSON.stringify(draft);
			await goto(resolve('/(panel)/web/posts'));
		});
	}
</script>

<form onsubmit={save}>
	<fieldset class="card card-body form" disabled={!editable}>
		<legend class="sr-only">{t('Contenido')}</legend>
		<div class="locales">
			<div class="segmented" role="group" aria-label={t('Idioma del artículo')}>
				{#each draft.translations as { locale } (locale)}
					<button
						type="button"
						class={{ active: locale === text.locale }}
						aria-pressed={locale === text.locale}
						onclick={() => (current = locale)}
					>
						{webLocales[locale]}
					</button>
				{/each}
			</div>
			{#if editable && missing.length > 0}
				<select
					class="select"
					aria-label={t('Agregar idioma')}
					value=""
					onchange={({ currentTarget }) => {
						const locale = currentTarget.value as WebLocale;
						currentTarget.value = '';
						addLocale(locale);
					}}
				>
					<option value="" disabled>{t('Agregar idioma')}</option>
					{#each missing as locale (locale)}
						<option value={locale}>{webLocales[locale]}</option>
					{/each}
				</select>
			{/if}
			{#if editable && text.locale !== 'es'}
				<button class="btn btn-ghost btn-sm" type="button" onclick={removeLocale}>
					{t('Quitar idioma')}
				</button>
			{/if}
		</div>

		<label class="field">
			<span class="field-label">{t('Título')}</span>
			<input
				class="input"
				value={text.title}
				oninput={({ currentTarget }) => {
					text.slug = followSlug(text.slug, text.title, currentTarget.value);
					text.title = currentTarget.value;
				}}
				required
				maxlength="200"
			/>
		</label>
		<label class="field">
			<span class="field-label">{t('Enlace')}</span>
			<input
				class="input mono"
				bind:value={text.slug}
				required
				maxlength="160"
				pattern="[a-z0-9]+(-[a-z0-9]+)*"
				title={t('Solo minúsculas sin tildes, números y guiones.')}
			/>
		</label>
		<label class="field">
			<span class="field-label">{t('Resumen')}</span>
			<textarea class="textarea" bind:value={text.excerpt} rows="2" maxlength="1000"></textarea>
		</label>
		<label class="field">
			<span class="field-label">{t('Contenido')}</span>
			<textarea class="textarea content" bind:value={text.content_md} rows="20"></textarea>
			<span class="field-hint">{t('Se escribe en Markdown.')}</span>
		</label>
		<details>
			<summary>{t('Cómo se ve en buscadores')}</summary>
			<div class="form">
				<label class="field">
					<span class="field-label">{t('Título para buscadores')}</span>
					<input class="input" bind:value={text.seo_title} maxlength="200" />
				</label>
				<label class="field">
					<span class="field-label">{t('Descripción para buscadores')}</span>
					<textarea class="textarea" bind:value={text.seo_description} rows="2" maxlength="320"
					></textarea>
				</label>
			</div>
		</details>
	</fieldset>

	<div class="side">
		<fieldset class="card card-body form" disabled={!editable}>
			<legend class="sr-only">{t('Publicación')}</legend>
			<label class="field">
				<span class="field-label">{t('Estado')}</span>
				<select class="select" bind:value={draft.status}>
					{#each Object.entries(postStatuses()) as [value, { label }] (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Fecha de publicación')}</span>
				<input
					class="input"
					type="datetime-local"
					bind:value={draft.published_at}
					required={draft.status === 'scheduled'}
				/>
				{#if draft.status === 'published'}
					<span class="field-hint">{t('Vacía usa la fecha de hoy.')}</span>
				{/if}
			</label>
			<label class="field">
				<span class="field-label">{t('Autor')}</span>
				<select class="select" bind:value={draft.author_id} required>
					{#each options.authors as { id, name } (id)}<option value={id}>{name}</option>{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Categoría')}</span>
				<select class="select" bind:value={draft.category_id}>
					<option value="">{t('Sin categoría')}</option>
					{#each options.categories as { id, name } (id)}<option value={id}>{name}</option>{/each}
				</select>
			</label>
			{#if options.tags.length > 0}
				<div class="field" role="group" aria-label={t('Etiquetas')}>
					<span class="field-label">{t('Etiquetas')}</span>
					<div class="tags">
						{#each options.tags as { id, name } (id)}
							<label class="checkbox-row">
								<input type="checkbox" value={id} bind:group={draft.tag_ids} />{name}
							</label>
						{/each}
					</div>
				</div>
			{/if}
			<label class="checkbox-row">
				<input type="checkbox" bind:checked={draft.featured} />{t('Destacado')}
			</label>
			<label class="checkbox-row">
				<input type="checkbox" bind:checked={draft.comments_open} />{t('Permitir comentarios')}
			</label>
			{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
			{#if notice && !changed}<p class="alert alert-success" role="status">{notice}</p>{/if}
			{#if editable}
				<button class="btn btn-primary" disabled={action.running}>
					{action.running ? t('Guardando…') : t('Guardar')}
				</button>
				{#if post}
					<button class="btn btn-ghost" type="button" disabled={action.running} onclick={remove}>
						{t('Eliminar')}
					</button>
				{/if}
			{/if}
		</fieldset>
		{#if post}<PostCover postId={post.id} url={post.cover_url} {editable} />{/if}
	</div>
</form>

<style>
	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 280px;
		align-items: start;
		gap: var(--space-5);
	}

	.side,
	details .form {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.locales {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.locales .select {
		width: auto;
	}

	.content {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	summary {
		font-size: 0.8125rem;
		color: var(--text-secondary);
		cursor: pointer;
	}

	details .form {
		margin-top: var(--space-4);
	}

	.tags {
		max-height: 180px;
		overflow-y: auto;
	}

	@media (max-width: 1000px) {
		form {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
