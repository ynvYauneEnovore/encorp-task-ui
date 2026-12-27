<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { LogOut } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isCurrent, visibleGroups } from '#lib/navigation.ts';
	import { session } from '#lib/session.svelte.ts';
	import Avatar from './Avatar.svelte';
	import Logo from './Logo.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const groups = $derived(
		visibleGroups((permission) => session.can(permission), session.me?.platform_admin ?? false)
	);
	const staff = $derived(session.me?.staff);
</script>

<svelte:window onkeydown={({ key }) => key === 'Escape' && (open = false)} />

{#if open}
	<button class="scrim" aria-label={t('Cerrar menú')} onclick={() => (open = false)}></button>
{/if}

<aside class={{ open }}>
	<a class="brand" href={resolve('/(panel)')} onclick={() => (open = false)}><Logo /></a>

	<nav aria-label={t('Navegación principal')}>
		{#each groups as group (group.label)}
			<span class="group">{group.label}</span>
			{#each group.items as { route, label, icon: Icon } (route)}
				<a
					class="item"
					href={resolve(route)}
					aria-current={isCurrent(resolve(route), page.url.pathname) ? 'page' : undefined}
					onclick={() => (open = false)}
				>
					<Icon size={17} />
					{label}
				</a>
			{/each}
		{/each}
	</nav>

	{#if staff}
		<div class="person">
			<a href={resolve('/(panel)/profile')} title={t('Mi perfil')} onclick={() => (open = false)}>
				<Avatar name={staff.full_name} src={staff.avatar_url} />
				<span class="who">
					<span class="truncate">{staff.full_name}</span>
					<small class="truncate">{staff.email}</small>
				</span>
			</a>
			<button
				class="btn btn-ghost btn-icon"
				title={t('Cerrar sesión')}
				aria-label={t('Cerrar sesión')}
				onclick={() => session.signOut()}
			>
				<LogOut size={16} />
			</button>
		</div>
	{/if}
</aside>

<style>
	aside {
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		width: var(--sidebar-width);
		background: var(--bg-surface);
		border-right: 1px solid var(--border-dim);
	}

	.brand {
		display: flex;
		align-items: center;
		height: var(--topbar-height);
		padding: 0 var(--space-5);
		border-bottom: 1px solid var(--border-dim);
	}

	nav {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: var(--space-3);
		overflow-y: auto;
	}

	.group {
		padding: var(--space-3) var(--space-3) var(--space-1);
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-muted);
	}

	.item {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 36px;
		padding: 0 var(--space-3);
		border-radius: var(--radius-md);
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--text-secondary);
		transition: background-color var(--transition-fast);
	}

	.item:hover {
		background: var(--bg-surface-hover);
		color: var(--text-primary);
	}

	.item[aria-current] {
		background: var(--accent-soft);
		color: var(--accent-fg);
	}

	.person {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-top: 1px solid var(--border-dim);
	}

	.person a {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--space-3);
		min-width: 0;
	}

	.who {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		font-size: 0.8125rem;
		font-weight: 500;
	}

	small {
		font-weight: 400;
		color: var(--text-muted);
	}

	.scrim {
		display: none;
	}

	@media (max-width: 900px) {
		aside {
			position: fixed;
			inset: 0 auto 0 0;
			z-index: var(--z-drawer);
			visibility: hidden;
			transform: translateX(-100%);
			transition:
				transform var(--transition-base),
				visibility var(--transition-base);
		}

		aside.open {
			visibility: visible;
			transform: none;
			box-shadow: var(--shadow-lg);
		}

		.item {
			min-height: 44px;
		}

		.scrim {
			position: fixed;
			inset: 0;
			z-index: var(--z-drawer-scrim);
			display: block;
			border: 0;
			background: var(--bg-scrim);
		}
	}
</style>
