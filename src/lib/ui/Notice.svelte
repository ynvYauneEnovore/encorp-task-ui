<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, text, children }: { title?: string; text: string; children?: Snippet } = $props();
</script>

<div class="notice">
	{#if title}<h2>{title}</h2>{/if}
	<p>{text}</p>
	{@render children?.()}
</div>

<style>
	.notice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-8) var(--space-4);
		text-align: center;
	}

	h2 {
		font-size: 1rem;
		font-weight: 600;
	}

	p {
		max-width: 48ch;
		color: var(--text-secondary);
	}
</style>
