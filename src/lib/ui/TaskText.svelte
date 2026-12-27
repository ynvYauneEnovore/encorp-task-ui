<script lang="ts">
	import { Action } from '#lib/action.svelte.ts';
	import type { Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Task } from '#lib/tasks.ts';

	interface Props {
		task: Task;
		editable: boolean;
		save: (change: Schemas['TaskPatch']) => Promise<void>;
	}

	let { task, editable, save }: Props = $props();

	let editing = $state(false);
	let title = $state('');
	let description = $state('');
	const action = new Action();

	function edit() {
		title = task.title;
		description = task.description ?? '';
		editing = true;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const saved = await action.run(() => save({ title, description: description || null }));
		if (saved) editing = false;
	}
</script>

{#if editing}
	<form class="form" onsubmit={submit}>
		<label class="field">
			<span class="field-label">{t('Título')}</span>
			<input class="input" bind:value={title} required maxlength="200" />
		</label>
		<label class="field">
			<span class="field-label">{t('Descripción')}</span>
			<textarea class="textarea" bind:value={description} rows="8"></textarea>
		</label>
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<div class="actions">
			<button class="btn btn-primary" disabled={action.running}>
				{action.running ? t('Guardando…') : t('Guardar')}
			</button>
			<button class="btn btn-ghost" type="button" onclick={() => (editing = false)}>
				{t('Cancelar')}
			</button>
		</div>
	</form>
{:else}
	<div class="text">
		<h1>{task.title}</h1>
		{#if editable}
			<button class="btn btn-secondary btn-sm" onclick={edit}>{t('Editar')}</button>
		{/if}
	</div>
	{#if task.description}
		<p>{task.description}</p>
	{:else}
		<p class="text-muted">{t('Sin descripción.')}</p>
	{/if}
{/if}

<style>
	.text {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-3);
	}

	h1 {
		font-size: 1.375rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}

	p {
		max-width: 72ch;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.actions {
		display: flex;
		gap: var(--space-2);
	}
</style>
