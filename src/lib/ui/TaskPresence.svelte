<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';
	import { live, type Viewer } from '#lib/live.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from './Avatar.svelte';

	let { taskId }: { taskId: string } = $props();

	let viewers = $state.raw<Viewer[]>([]);
	let writer = $state('');

	const others = $derived(viewers.filter(({ staff_id }) => staff_id !== session.me?.staff.id));

	$effect(() => {
		if (live.joined === 0) return;
		let forget: ReturnType<typeof setTimeout> | undefined;
		const listeners = [
			live.on('task_presence', (event) => {
				if (event.task_id === taskId) viewers = event.viewers;
			}),
			live.on('task_typing', (event) => {
				if (event.task_id !== taskId || event.staff_id === session.me?.staff.id) return;
				clearTimeout(forget);
				writer = event.typing ? event.name : '';
				// Quien cierra la pestaña no alcanza a avisar que dejó de escribir.
				forget = setTimeout(() => (writer = ''), 6000);
			}),
			live.watch(taskId)
		];
		return () => {
			clearTimeout(forget);
			listeners.forEach((off) => off());
			viewers = [];
			writer = '';
		};
	});
</script>

<div role="status">
	{#if writer}<small>{t('{name} está escribiendo…', { name: writer })}</small>{/if}
	{#each others as { staff_id, name, avatar_url } (staff_id)}
		<span title={t('{name} está viendo esta tarea', { name })}>
			<Avatar {name} src={avatar_url} size={26} />
			<span class="sr-only">{t('{name} está viendo esta tarea', { name })}</span>
		</span>
	{/each}
</div>

<style>
	div {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		min-height: 28px;
		margin-left: auto;
	}

	small {
		margin-right: var(--space-2);
		color: var(--text-muted);
	}
</style>
