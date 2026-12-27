<script lang="ts">
	/** Barras de un solo color: comparan cantidades y cada una muestra su número. */
	let { title, items }: { title: string; items: { label: string; value: number }[] } = $props();

	const most = $derived(Math.max(1, ...items.map(({ value }) => value)));
	const id = $props.id();
</script>

<section class="card card-body" aria-labelledby={id}>
	<h2 class="section-title" {id}>{title}</h2>
	<dl>
		{#each items as { label, value } (label)}
			<dt>{label}</dt>
			<dd>
				<span class="track"><span style:width="{(value / most) * 100}%"></span></span>
				{value}
			</dd>
		{/each}
	</dl>
</section>

<style>
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		margin-top: var(--space-4);
		font-size: 0.8125rem;
	}

	dt {
		color: var(--text-secondary);
	}

	dd {
		display: grid;
		grid-template-columns: 1fr 4ch;
		align-items: center;
		gap: var(--space-3);
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	.track {
		height: 10px;
	}

	.track span {
		display: block;
		height: 100%;
		border-radius: 0 var(--radius-xs) var(--radius-xs) 0;
		background: var(--accent);
	}
</style>
