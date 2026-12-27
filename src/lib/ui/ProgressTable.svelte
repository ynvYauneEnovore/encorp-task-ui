<script lang="ts">
	import { duration } from '#lib/format.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Schemas } from '#lib/api/client.ts';

	interface Row {
		id: string;
		name: string;
		href?: string;
		tasks: Schemas['Progress'];
		tracked_minutes: number;
	}

	let { title, column, rows }: { title: string; column: string; rows: Row[] } = $props();

	const percent = ({ open, done }: Schemas['Progress']) =>
		open + done === 0 ? 0 : Math.round((done / (open + done)) * 100);
</script>

<section class="card table-wrap">
	<h2 class="card-header section-title">{title}</h2>
	<table class="table">
		<thead>
			<tr>
				<th>{column}</th>
				<th>{t('Avance')}</th>
				<th class="number">{t('Abiertas')}</th>
				<th class="number">{t('Terminadas')}</th>
				<th class="number">{t('Tiempo')}</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as { id, name, href, tasks, tracked_minutes } (id)}
				<tr>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- ya viene resuelta -->
					<td class="cell-strong">
						{#if href}<a {href}>{name}</a>{:else}{name}{/if}
					</td>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
					<td>
						<span class="progress">
							<span class="track"><span style:width="{percent(tasks)}%"></span></span>
							{percent(tasks)} %
						</span>
					</td>
					<td class="number">{tasks.open}</td>
					<td class="number">{tasks.done}</td>
					<td class="number">{duration(tracked_minutes)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	.number {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	a:hover {
		text-decoration: underline;
	}

	.progress {
		display: grid;
		grid-template-columns: minmax(80px, 160px) 5ch;
		align-items: center;
		gap: var(--space-3);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.track {
		height: 6px;
		border-radius: var(--radius-full);
		background: var(--neutral-soft);
		overflow: hidden;
	}

	.track span {
		display: block;
		height: 100%;
		background: var(--accent);
	}
</style>
