<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<svelte:head><title>{title} · WORKER</title></svelte:head>

<header>
	<h1>{title}</h1>
	{@render children?.()}
</header>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-height: 36px;
	}

	h1 {
		font-size: 1.375rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}
</style>
