<script lang="ts">
	import { day as format, t } from '#lib/i18n/index.svelte.ts';
	import type { AiDay } from '#lib/usage.ts';

	/** Una columna por día; al pasar el cursor o enfocar muestra el detalle. */
	let { title, days }: { title: string; days: AiDay[] } = $props();

	const most = $derived(Math.max(1, ...days.map(({ calls }) => calls)));
	const id = $props.id();
</script>

<section class="card card-body" aria-labelledby={id}>
	<h2 class="section-title" {id}>{title}</h2>
	<ol>
		{#each days as { day, calls, errors } (day)}
			<li>
				<span class="bar" style:height="{(calls / most) * 100}%"></span>
				<span class="tip">
					{t('{day}: {calls} consultas, {errors} con error', {
						day: format(day),
						calls,
						errors
					})}
				</span>
			</li>
		{/each}
	</ol>
	<p class="axis text-muted">
		<span>{format(days[0].day)}</span>
		<span>{t('Máximo en un día: {count}', { count: most })}</span>
		<span>{format(days[days.length - 1].day)}</span>
	</p>
</section>

<style>
	ol {
		position: relative;
		display: flex;
		gap: 2px;
		height: 120px;
		margin-top: var(--space-6);
		border-bottom: 1px solid var(--border-subtle);
		list-style: none;
	}

	li {
		display: flex;
		flex: 1;
		align-items: flex-end;
		justify-content: center;
	}

	li:hover {
		background: var(--bg-surface-hover);
	}

	.bar {
		width: 100%;
		max-width: 20px;
		border-radius: var(--radius-xs) var(--radius-xs) 0 0;
		background: var(--accent);
	}

	.tip {
		position: absolute;
		top: calc(-1 * var(--space-5));
		right: 0;
		opacity: 0;
		pointer-events: none;
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	li:hover .tip {
		opacity: 1;
	}

	.axis {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-top: var(--space-2);
		font-size: 0.75rem;
	}
</style>
