<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { ArrowDown, ArrowUp, Plus } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import TestimonialForm from '#lib/ui/TestimonialForm.svelte';
	import { moved } from '#lib/website.ts';
	import type { PageProps } from './$types';

	type Testimonial = Schemas['Testimonial'];

	let { data }: PageProps = $props();

	/** `null`: formulario cerrado; `'new'`: uno nuevo. */
	let editing = $state.raw<Testimonial | 'new' | null>(null);
	const action = new Action();
	const editable = $derived(session.can('web:write'));

	const quote = ({ translations }: Testimonial) =>
		translations.find(({ locale }) => locale === 'es')?.quote ?? '';

	const move = (from: number, step: 1 | -1) =>
		action.run(async () => {
			const ids = moved(
				data.testimonials.map(({ id }) => id),
				from,
				step
			);
			await body(api.PUT('/v1/web/testimonials/order', { body: { ids } }));
			await invalidateAll();
		});

	function remove({ id, author_name }: Testimonial) {
		if (!confirm(t('¿Eliminar el testimonio de {name}?', { name: author_name }))) return;
		return action.run(async () => {
			await body(api.DELETE('/v1/web/testimonials/{id}', { params: { path: { id } } }));
			await invalidateAll();
		});
	}
</script>

<div class="page">
	<PageHeader title={t('Testimonios')}>
		{#if editable}
			<button class="btn btn-primary" onclick={() => (editing = 'new')}>
				<Plus size={16} />{t('Agregar testimonio')}
			</button>
		{/if}
	</PageHeader>
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}

	<div class="card">
		{#each data.testimonials as testimonial, index (testimonial.id)}
			{const { author_name: name, company, location, rating, status } = $derived(testimonial)}
			<article>
				<Avatar {name} src={testimonial.avatar_url} />
				<div>
					<header>
						<strong>{name}</strong>
						<span class={['badge', status === 'published' && 'badge-success']}>
							{status === 'published' ? t('Publicado') : t('Borrador')}
						</span>
						{#if rating}
							<span role="img" aria-label={t('{rating} de 5 estrellas', { rating })}>
								{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
							</span>
						{/if}
					</header>
					<p class="text-muted">{[company, location].filter(Boolean).join(' · ')}</p>
					<q>{quote(testimonial)}</q>
				</div>
				{#if editable}
					<div class="actions">
						<button
							class="btn btn-ghost btn-icon"
							aria-label={t('Subir a {name}', { name })}
							disabled={action.running || index === 0}
							onclick={() => move(index, -1)}
						>
							<ArrowUp size={16} />
						</button>
						<button
							class="btn btn-ghost btn-icon"
							aria-label={t('Bajar a {name}', { name })}
							disabled={action.running || index === data.testimonials.length - 1}
							onclick={() => move(index, 1)}
						>
							<ArrowDown size={16} />
						</button>
						<button class="btn btn-ghost btn-sm" onclick={() => (editing = testimonial)}>
							{t('Editar')}<span class="sr-only">{name}</span>
						</button>
						<button
							class="btn btn-ghost btn-sm"
							disabled={action.running}
							onclick={() => remove(testimonial)}
						>
							{t('Eliminar')}<span class="sr-only">{name}</span>
						</button>
					</div>
				{/if}
			</article>
		{:else}
			<Notice text={t('Aún no hay testimonios.')} />
		{/each}
	</div>
	{#if data.testimonials.length > 1}
		<p class="field-hint">{t('En el sitio aparecen en este mismo orden.')}</p>
	{/if}
</div>

{#if editing}
	<TestimonialForm
		testimonial={editing === 'new' ? undefined : editing}
		onclose={() => (editing = null)}
	/>
{/if}

<style>
	article {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
		font-size: 0.8125rem;
	}

	article + article {
		border-top: 1px solid var(--border-dim);
	}

	article > div:not(.actions) {
		flex: 1 1 240px;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	header,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.actions {
		gap: 0;
	}

	q {
		color: var(--text-secondary);
	}
</style>
