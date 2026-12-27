<script lang="ts">
	import type { Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { priorities, statuses, type Priority, type Task, type TaskStatus } from '#lib/tasks.ts';

	interface Props {
		task: Task;
		people: { id: string; name: string }[];
		milestones: Schemas['Milestone'][];
		disabled: boolean;
		onchange: (change: Schemas['TaskPatch']) => void;
	}

	let { task, people, milestones, disabled, onchange }: Props = $props();

	// La persona asignada o el hito pueden no estar entre las opciones que esta persona ve.
	const assignees = $derived(
		task.assigned_membership_id && !people.some(({ id }) => id === task.assigned_membership_id)
			? [...people, { id: task.assigned_membership_id, name: task.assignee_name ?? '' }]
			: people
	);
	const options = $derived(
		milestones.filter(({ id, status }) => status === 'OPEN' || id === task.milestone_id)
	);

	const labels = (text: string) =>
		text
			.split(',')
			.map((label) => label.trim())
			.filter(Boolean);
</script>

<fieldset class="card card-body form" {disabled}>
	<legend class="sr-only">{t('Datos de la tarea')}</legend>
	<label class="field">
		<span class="field-label">{t('Estado')}</span>
		<select
			class="select"
			value={task.status}
			onchange={({ currentTarget }) => onchange({ status: currentTarget.value as TaskStatus })}
		>
			{#each Object.entries(statuses) as [value, { label }] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<label class="field">
		<span class="field-label">{t('Prioridad')}</span>
		<select
			class="select"
			value={task.priority}
			onchange={({ currentTarget }) => onchange({ priority: currentTarget.value as Priority })}
		>
			{#each Object.entries(priorities) as [value, { label }] (value)}
				<option {value}>{label}</option>
			{/each}
		</select>
	</label>
	<label class="field">
		<span class="field-label">{t('Responsable')}</span>
		<select
			class="select"
			value={task.assigned_membership_id ?? ''}
			onchange={({ currentTarget }) =>
				onchange({ assigned_membership_id: currentTarget.value || null })}
		>
			<option value="">{t('Nadie')}</option>
			{#each assignees as { id, name } (id)}<option value={id}>{name}</option>{/each}
		</select>
	</label>
	<label class="field">
		<span class="field-label">{t('Hito')}</span>
		<select
			class="select"
			value={task.milestone_id ?? ''}
			onchange={({ currentTarget }) => onchange({ milestone_id: currentTarget.value || null })}
		>
			<option value="">{t('Sin hito')}</option>
			{#each options as { id, name } (id)}<option value={id}>{name}</option>{/each}
		</select>
	</label>
	<label class="field">
		<span class="field-label">{t('Vence')}</span>
		<input
			class="input"
			type="date"
			value={task.due_date ?? ''}
			onchange={({ currentTarget }) => onchange({ due_date: currentTarget.value || null })}
		/>
	</label>
	<label class="field">
		<span class="field-label">{t('Etiquetas')}</span>
		<input
			class="input"
			value={task.labels.join(', ')}
			onchange={({ currentTarget }) => onchange({ labels: labels(currentTarget.value) })}
		/>
		<span class="field-hint">{t('Sepáralas con comas.')}</span>
	</label>
</fieldset>

<style>
	fieldset {
		min-width: 0;
	}
</style>
