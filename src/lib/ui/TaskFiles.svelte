<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Paperclip } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { fileSize } from '#lib/format.ts';
	import { moment, t } from '#lib/i18n/index.svelte.ts';
	import { session } from '#lib/session.svelte.ts';

	type Attachment = Schemas['Attachment'];

	let { taskId, files, editable }: { taskId: string; files: Attachment[]; editable: boolean } =
		$props();

	/** El límite de la API; avisar antes evita subir para nada. */
	const MAX_BYTES = 10 * 1024 * 1024;

	const action = new Action();

	const removable = (file: Attachment) =>
		session.membership?.role === 'ADMIN' ||
		file.uploader_membership_id === session.membership?.membership_id;

	const upload = (chosen: File[]) =>
		action.run(async () => {
			const large = chosen.find(({ size }) => size > MAX_BYTES);
			if (large) throw new Error(t('{name} pesa más de 10 MB.', { name: large.name }));
			try {
				for (const file of chosen) {
					await body(
						api.POST('/v1/tasks/{id}/attachments', {
							params: { path: { id: taskId } },
							body: { file: file.name },
							bodySerializer: () => {
								const form = new FormData();
								form.append('file', file);
								return form;
							}
						})
					);
				}
			} finally {
				// Si uno falla, los anteriores ya se guardaron.
				await invalidateAll();
			}
		});

	/** La descarga necesita el token, así que un enlace directo no sirve. */
	const download = ({ id, file_name }: Attachment) =>
		action.run(async () => {
			const params = { path: { id: taskId, attachment_id: id } };
			const content = await body(
				api.GET('/v1/tasks/{id}/attachments/{attachment_id}', { params, parseAs: 'blob' })
			);
			const link = document.createElement('a');
			link.href = URL.createObjectURL(content);
			link.download = file_name;
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
		});

	function remove({ id, file_name }: Attachment) {
		if (!confirm(t('¿Eliminar {name}?', { name: file_name }))) return;
		return action.run(async () => {
			const params = { path: { id: taskId, attachment_id: id } };
			await body(api.DELETE('/v1/tasks/{id}/attachments/{attachment_id}', { params }));
			await invalidateAll();
		});
	}
</script>

{#if editable || files.length > 0}
	<section>
		<h2 class="section-title">
			{t('Archivos')}
			{#if files.length > 0}<span class="count">{files.length}</span>{/if}
		</h2>
		<ul>
			{#each files as file (file.id)}
				<li>
					<button class="name" disabled={action.running} onclick={() => download(file)}>
						{file.file_name}
					</button>
					<span class="text-muted">
						{fileSize(file.size_bytes)} · {file.uploader_name} · {moment(file.created_at)}
					</span>
					{#if removable(file)}
						<button
							class="btn btn-ghost btn-sm"
							disabled={action.running}
							onclick={() => remove(file)}
						>
							{t('Eliminar')}<span class="sr-only">{file.file_name}</span>
						</button>
					{/if}
				</li>
			{/each}
		</ul>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		{#if editable}
			<label class={['btn btn-secondary', action.running && 'busy']}>
				<Paperclip size={15} />{action.running ? t('Un momento…') : t('Subir archivos')}
				<input
					class="sr-only"
					type="file"
					multiple
					disabled={action.running}
					onchange={({ currentTarget }) => {
						const chosen = [...(currentTarget.files ?? [])];
						// Vaciarlo permite elegir el mismo archivo otra vez.
						currentTarget.value = '';
						if (chosen.length > 0) void upload(chosen);
					}}
				/>
			</label>
		{/if}
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	ul {
		list-style: none;
		font-size: 0.8125rem;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-3);
		min-height: 40px;
	}

	li + li {
		border-top: 1px solid var(--border-dim);
	}

	.name {
		flex: 1 1 160px;
		border: 0;
		background: none;
		font-weight: 500;
		text-align: left;
		overflow-wrap: anywhere;
		cursor: pointer;
	}

	.name:hover {
		text-decoration: underline;
	}

	label {
		position: relative;
		align-self: flex-start;
	}

	label:focus-within {
		box-shadow: 0 0 0 3px var(--accent-ring);
	}

	.busy {
		opacity: 0.55;
	}
</style>
