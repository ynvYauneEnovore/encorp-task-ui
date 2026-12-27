<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';

	interface Props {
		name: string;
		detail?: string | null;
		posts: number;
		editable: boolean;
		disabled: boolean;
		onedit: () => void;
		onremove: () => void;
	}

	let { name, detail, posts, editable, disabled, onedit, onremove }: Props = $props();
</script>

<li>
	<div>
		<strong>{name}</strong>
		<span class="text-muted">
			{#if detail}{detail} ·{/if}
			{t('Artículos: {count}', { count: posts })}
		</span>
	</div>
	{#if editable}
		<button class="btn btn-ghost btn-sm" onclick={onedit}>
			{t('Editar')}<span class="sr-only">{name}</span>
		</button>
		<button class="btn btn-ghost btn-sm" {disabled} onclick={onremove}>
			{t('Eliminar')}<span class="sr-only">{name}</span>
		</button>
	{/if}
</li>

<style>
	li {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-2) var(--space-3) var(--space-2) var(--space-5);
		font-size: 0.8125rem;
	}

	li + :global(li) {
		border-top: 1px solid var(--border-dim);
	}

	div {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	strong {
		font-weight: 500;
	}
</style>
