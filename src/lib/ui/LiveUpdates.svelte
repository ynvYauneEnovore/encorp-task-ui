<!-- Mantiene la conexión en vivo y vuelve a leer lo que cambió. No dibuja nada. -->
<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { alertAbout } from '#lib/alerts.ts';
	import { inbox } from '#lib/inbox.svelte.ts';
	import { live, TASKS } from '#lib/live.svelte.ts';
	import { preferences } from '#lib/preferences.svelte.ts';

	let pending: ReturnType<typeof setTimeout> | undefined;
	let stale = false;

	/** Varios avisos seguidos son una sola lectura; una pestaña oculta espera a volver. */
	function refresh() {
		stale = true;
		if (document.hidden) return;
		clearTimeout(pending);
		pending = setTimeout(() => {
			stale = false;
			void invalidate(TASKS);
		}, 300);
	}

	const count = () => void inbox.refresh().catch(() => {});

	onMount(() => {
		count();
		void preferences.load().catch(() => {});
		const stop = live.start();
		// Sin conexión en vivo el panel funciona igual, solo que no se actualiza solo.
		stop.catch(() => {});
		return () => {
			clearTimeout(pending);
			void stop.then((close) => close());
		};
	});

	$effect(() => {
		if (live.joined === 0) return;
		if (live.joined > 1) {
			refresh();
			count();
		}
		const listeners = [
			live.on('task_updated', refresh),
			live.on('task_comment', refresh),
			live.on('task_dependency', refresh),
			live.on('task_attachment', refresh),
			live.on('notification', ({ type }) => {
				count();
				void alertAbout(type).catch(() => {});
			})
		];
		return () => listeners.forEach((off) => off());
	});
</script>

<svelte:document onvisibilitychange={() => stale && refresh()} />
