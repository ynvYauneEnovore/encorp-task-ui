<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Bell, Menu, Moon, Sun } from '@lucide/svelte';
	import { inbox } from '#lib/inbox.svelte.ts';
	import { language, t, type Locale } from '#lib/i18n/index.svelte.ts';
	import { preferences } from '#lib/preferences.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import RunningTimer from './RunningTimer.svelte';

	let { onmenu }: { onmenu: () => void } = $props();

	const memberships = $derived(session.me?.memberships ?? []);

	// Se ve al instante; si no se pudo guardar, queda solo en este equipo.
	function chooseLanguage(locale: Locale) {
		language.choose(locale);
		void preferences.save({ locale }).catch(() => {});
	}

	function toggleTheme() {
		const next = theme.current === 'dark' ? 'light' : 'dark';
		theme.choose(next);
		void preferences.save({ theme: next }).catch(() => {});
	}

	async function changeTenant(tenantId: string) {
		session.choose(tenantId);
		// Lo que estaba abierto pertenece a la organización anterior.
		await goto(resolve('/(panel)'));
		await invalidateAll();
	}
</script>

<header>
	<button class="btn btn-ghost btn-icon menu" aria-label={t('Abrir menú')} onclick={onmenu}>
		<Menu size={18} />
	</button>

	{#if memberships.length > 1}
		<select
			class="select tenant"
			aria-label={t('Organización')}
			value={session.tenantId}
			onchange={({ currentTarget }) => changeTenant(currentTarget.value)}
		>
			{#each memberships as { tenant_id, tenant_name } (tenant_id)}
				<option value={tenant_id}>{tenant_name}</option>
			{/each}
		</select>
	{:else}
		<span class="tenant truncate">{session.membership?.tenant_name ?? ''}</span>
	{/if}

	<RunningTimer />
	<a
		class="btn btn-ghost btn-icon bell"
		href={resolve('/(panel)/notifications')}
		title={t('Avisos')}
		aria-label={inbox.unseen > 0
			? t('Avisos: {count} nuevos', { count: inbox.unseen })
			: t('Avisos')}
	>
		<Bell size={17} />
		{#if inbox.unseen > 0}<span>{inbox.unseen > 99 ? '99+' : inbox.unseen}</span>{/if}
	</a>
	<select
		class="select language"
		aria-label={t('Idioma')}
		value={language.locale}
		onchange={({ currentTarget }) => chooseLanguage(currentTarget.value as Locale)}
	>
		<option value="es">ES</option>
		<option value="en">EN</option>
	</select>
	<button
		class="btn btn-ghost btn-icon"
		title={t('Cambiar tema')}
		aria-label={t('Cambiar tema')}
		onclick={toggleTheme}
	>
		{#if theme.current === 'dark'}<Sun size={17} />{:else}<Moon size={17} />{/if}
	</button>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		height: var(--topbar-height);
		flex-shrink: 0;
		padding: 0 var(--space-6);
		background: var(--bg-surface);
		border-bottom: 1px solid var(--border-dim);
	}

	.tenant {
		width: auto;
		max-width: 260px;
		margin-right: auto;
		font-weight: 600;
	}

	.language {
		width: auto;
	}

	.bell {
		position: relative;
	}

	.bell span {
		position: absolute;
		top: 0;
		right: 0;
		min-width: 16px;
		padding: 0 4px;
		border-radius: var(--radius-full);
		background: var(--accent);
		color: var(--accent-text);
		font-size: 0.625rem;
		font-weight: 600;
		line-height: 16px;
		text-align: center;
	}

	.menu {
		display: none;
	}

	@media (max-width: 900px) {
		header {
			padding: 0 var(--space-3);
		}

		.menu {
			display: inline-flex;
		}

		.tenant {
			max-width: 45vw;
		}
	}
</style>
