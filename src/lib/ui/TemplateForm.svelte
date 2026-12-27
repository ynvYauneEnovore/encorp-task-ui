<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Action } from '#lib/action.svelte.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Person } from '#lib/mentions.ts';
	import { lines, recurrences, type Recurrence } from '#lib/recurrence.ts';
	import { labelsOf, priorities, type Priority } from '#lib/tasks.ts';
	import Dialog from './Dialog.svelte';

	interface Props {
		projectId: string;
		people: Person[];
		/** Sin ella, crea una nueva. */
		template?: Schemas['Template'];
		onclose: () => void;
	}

	let { projectId, people, template, onclose }: Props = $props();

	/* svelte-ignore state_referenced_locally */
	const initial = template;
	let name = $state(initial?.name ?? '');
	let title = $state(initial?.title ?? '');
	let description = $state(initial?.description ?? '');
	let priority = $state<Priority>(initial?.priority ?? 'MEDIUM');
	let assignee = $state(initial?.assigned_membership_id ?? '');
	let labels = $state(initial?.labels?.join(', ') ?? '');
	let checklist = $state(initial?.checklist?.join('\n') ?? '');
	let dueIn = $state<number | null>(initial?.due_in_days ?? null);
	let recurrence = $state<Recurrence>(initial?.recurrence ?? 'NONE');
	let starts = $state(initial?.starts_on ?? '');
	let active = $state(initial?.active ?? true);
	const action = new Action();

	async function save(event: SubmitEvent) {
		event.preventDefault();
		const content = {
			name,
			title,
			description: description || null,
			priority,
			labels: labelsOf(labels),
			assigned_membership_id: assignee || null,
			checklist: lines(checklist),
			due_in_days: dueIn,
			recurrence,
			starts_on: recurrence === 'NONE' ? null : starts || null,
			active
		};
		const saved = await action.run(async () => {
			if (initial) {
				const params = { path: { id: initial.id } };
				await body(api.PUT('/v1/templates/{id}', { params, body: content }));
			} else {
				const params = { path: { id: projectId } };
				await body(api.POST('/v1/projects/{id}/templates', { params, body: content }));
			}
			await invalidateAll();
		});
		if (saved) onclose();
	}
</script>

<Dialog title={initial ? t('Editar plantilla') : t('Crear plantilla')} {onclose}>
	<form class="form" onsubmit={save}>
		<label class="field">
			<span class="field-label">{t('Nombre de la plantilla')}</span>
			<input class="input" bind:value={name} required maxlength="150" />
		</label>
		<label class="field">
			<span class="field-label">{t('Título de la tarea')}</span>
			<input class="input" bind:value={title} required maxlength="200" />
		</label>
		<label class="field">
			<span class="field-label">{t('Descripción')}</span>
			<textarea class="textarea" bind:value={description} rows="2"></textarea>
		</label>
		<label class="field">
			<span class="field-label">{t('Subtareas')}</span>
			<textarea class="textarea" bind:value={checklist} rows="3"></textarea>
			<span class="field-hint">{t('Una por línea.')}</span>
		</label>
		<label class="field">
			<span class="field-label">{t('Etiquetas')}</span>
			<input class="input" bind:value={labels} />
			<span class="field-hint">{t('Sepáralas con comas.')}</span>
		</label>
		<div class="form-grid">
			<label class="field">
				<span class="field-label">{t('Prioridad')}</span>
				<select class="select" bind:value={priority}>
					{#each Object.entries(priorities) as [value, { label }] (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Responsable')}</span>
				<select class="select" bind:value={assignee}>
					<option value="">{t('Nadie')}</option>
					{#each people as { id, name } (id)}<option value={id}>{name}</option>{/each}
				</select>
			</label>
			<label class="field">
				<span class="field-label">{t('Días para terminarla')}</span>
				<input class="input" type="number" min="0" max="365" bind:value={dueIn} />
			</label>
			<label class="field">
				<span class="field-label">{t('Se repite')}</span>
				<select class="select" bind:value={recurrence}>
					{#each Object.entries(recurrences()) as [value, label] (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
		</div>
		{#if recurrence !== 'NONE'}
			<label class="field">
				<span class="field-label">{t('Primera vez')}</span>
				<input class="input" type="date" bind:value={starts} />
				<span class="field-hint">{t('Vacío empieza hoy.')}</span>
			</label>
			<label class="checkbox-row">
				<input type="checkbox" bind:checked={active} />{t('Repetición activa')}
			</label>
		{/if}
		{#if action.failure}<p class="alert alert-danger" role="alert">{action.failure}</p>{/if}
		<button class="btn btn-primary" disabled={action.running}>
			{action.running ? t('Guardando…') : t('Guardar')}
		</button>
	</form>
</Dialog>
