<script lang="ts">
	import { media } from '#lib/api/client.ts';

	let {
		name,
		src = null,
		size = 32
	}: { name: string; src?: string | null; size?: number } = $props();

	const initials = $derived(
		name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((word) => word[0].toUpperCase())
			.join('')
	);
</script>

<span
	class="avatar"
	style:width="{size}px"
	style:height="{size}px"
	style:font-size="{size * 0.36}px"
>
	{#if src}
		<img src={media(src)} alt="" loading="lazy" />
	{:else}
		{initials}
	{/if}
</span>

<style>
	.avatar {
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		overflow: hidden;
		border-radius: var(--radius-full);
		background: var(--accent-soft);
		color: var(--accent-fg);
		font-weight: 600;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
