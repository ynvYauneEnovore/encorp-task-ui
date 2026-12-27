<script lang="ts">
	import { X } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';

	let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } =
		$props();

	const id = $props.id();

	/** `showModal` atrapa el foco y cierra con Escape. */
	function open(dialog: HTMLDialogElement) {
		dialog.showModal();
	}
</script>

<!-- Un clic en el fondo llega con el propio diálogo como destino. -->
<dialog
	aria-labelledby={id}
	{onclose}
	onclick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
	{@attach open}
>
	<div class="content">
		<header>
			<h2 {id}>{title}</h2>
			<button class="btn btn-ghost btn-icon" aria-label={t('Cerrar')} onclick={onclose}>
				<X size={17} />
			</button>
		</header>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		width: min(520px, calc(100vw - 2 * var(--space-4)));
		max-height: calc(100dvh - 2 * var(--space-6));
		margin: auto;
		border: 1px solid var(--overlay-border);
		border-radius: var(--radius-lg);
		background: var(--overlay-surface);
		color: inherit;
		box-shadow: var(--shadow-lg);
	}

	dialog::backdrop {
		background: var(--bg-scrim);
	}

	.content {
		padding: var(--space-5);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	h2 {
		font-size: 1rem;
		font-weight: 600;
	}
</style>
