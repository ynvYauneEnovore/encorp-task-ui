<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, media } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { upload } from '#lib/upload.ts';

	interface Props {
		postId: string;
		url: string | null | undefined;
		editable: boolean;
	}

	let { postId, url, editable }: Props = $props();

	const action = new Action();
	const params = $derived({ path: { id: postId } });

	const set = (file: File) =>
		action.run(async () => {
			await body(api.PUT('/v1/web/posts/{id}/cover', { params, ...upload(file) }));
			await invalidateAll();
		});

	const remove = () =>
		action.run(async () => {
			await body(api.DELETE('/v1/web/posts/{id}/cover', { params }));
			await invalidateAll();
		});
</script>

<section class="card card-body">
	<h2 class="field-label">{t('Portada')}</h2>
	{#if url}<img src={media(url)} alt={t('Portada')} />{/if}
	{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
	{#if editable}
		<div>
			<label class={['btn btn-secondary btn-sm', action.running && 'busy']}>
				{url ? t('Cambiar') : t('Subir portada')}
				<input
					class="sr-only"
					type="file"
					accept="image/png,image/jpeg,image/webp"
					disabled={action.running}
					onchange={({ currentTarget }) => {
						const file = currentTarget.files?.[0];
						currentTarget.value = '';
						if (file) void set(file);
					}}
				/>
			</label>
			{#if url}
				<button
					class="btn btn-ghost btn-sm"
					type="button"
					disabled={action.running}
					onclick={remove}
				>
					{t('Quitar')}
				</button>
			{/if}
		</div>
		<span class="field-hint">{t('PNG, JPG o WebP de hasta 3 MB.')}</span>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	img {
		width: 100%;
		border-radius: var(--radius-md);
	}

	div {
		display: flex;
		gap: var(--space-2);
	}

	label {
		position: relative;
	}

	label:focus-within {
		box-shadow: 0 0 0 3px var(--accent-ring);
	}

	.busy {
		opacity: 0.55;
	}
</style>
