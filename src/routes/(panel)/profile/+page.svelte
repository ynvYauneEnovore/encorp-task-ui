<script lang="ts">
	import { Volume2 } from '@lucide/svelte';
	import { Action } from '#lib/action.svelte.ts';
	import { askDesktop } from '#lib/alerts.ts';
	import { api, body, type Schemas } from '#lib/api/client.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { preferences } from '#lib/preferences.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import { play, soundNames, type Sound } from '#lib/sounds.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { upload } from '#lib/upload.ts';

	const photo = new Action();
	let failure = $state('');
	const staff = $derived(session.me?.staff);
	const settings = $derived(preferences.current);
	const events = $derived([
		{ key: 'task' as const, label: t('Novedades de mis tareas') },
		{ key: 'mention' as const, label: t('Menciones') },
		{ key: 'commit' as const, label: t('Tareas terminadas por un commit') }
	]);

	/** Si falla, volver a leer devuelve cada control a su valor guardado. */
	async function save(change: Parameters<typeof preferences.save>[0]) {
		failure = '';
		try {
			await preferences.save(change);
		} catch (error) {
			failure = error instanceof Error ? error.message : String(error);
			await preferences.load().catch(() => {});
		}
	}

	const setPhoto = (file: File) =>
		photo.run(async () => {
			await body(api.PUT('/v1/me/avatar', upload(file)));
			await session.refresh();
		});

	const removePhoto = () =>
		photo.run(async () => {
			await body(api.DELETE('/v1/me/avatar'));
			await session.refresh();
		});

	async function setDesktop(wanted: boolean) {
		if (wanted && !(await askDesktop())) {
			failure = t('Tu navegador no permite avisos. Actívalos en sus ajustes.');
			// Un objeto nuevo repinta la casilla con su valor real.
			if (settings) preferences.current = { ...settings };
			return;
		}
		await save({ desktop_alerts: wanted });
	}

	function setSound(key: (typeof events)[number]['key'], sound: Sound) {
		play(sound, settings?.sounds.volume ?? 0);
		return save({ sounds: { events: { [key]: sound } } });
	}
</script>

<div class="page">
	<PageHeader title={t('Mi perfil')} />

	{#if staff}
		<section class="card card-body person">
			<Avatar name={staff.full_name} src={staff.avatar_url} size={72} />
			<div>
				<strong>{staff.full_name}</strong>
				<span class="text-secondary">{staff.email}</span>
				<div class="actions">
					<label class={['btn btn-secondary btn-sm', photo.running && 'busy']}>
						{photo.running ? t('Un momento…') : t('Cambiar foto')}
						<input
							class="sr-only"
							type="file"
							accept="image/png,image/jpeg,image/webp"
							disabled={photo.running}
							onchange={({ currentTarget }) => {
								const file = currentTarget.files?.[0];
								currentTarget.value = '';
								if (file) void setPhoto(file);
							}}
						/>
					</label>
					{#if staff.avatar_url}
						<button class="btn btn-ghost btn-sm" disabled={photo.running} onclick={removePhoto}>
							{t('Quitar foto')}
						</button>
					{/if}
				</div>
				<span class="field-hint">{t('PNG, JPG o WebP de hasta 2 MB.')}</span>
			</div>
			<button class="btn btn-secondary account" onclick={() => session.manageAccount()}>
				{t('Cambiar nombre, correo o clave')}
			</button>
		</section>
		{#if photo.failure}<p class="alert alert-danger" role="alert">{photo.failure}</p>{/if}
	{/if}

	{#if failure}<p class="alert alert-danger" role="alert">{failure}</p>{/if}
	{#if settings}
		<section class="card card-body form">
			<h2 class="section-title">{t('Apariencia')}</h2>
			<div class="form-grid">
				<label class="field">
					<span class="field-label">{t('Idioma')}</span>
					<select
						class="select"
						value={settings.locale}
						onchange={({ currentTarget }) =>
							save({ locale: currentTarget.value as Schemas['Locale'] })}
					>
						<option value="es">Español</option>
						<option value="en">English</option>
					</select>
				</label>
				<label class="field">
					<span class="field-label">{t('Tema')}</span>
					<select
						class="select"
						value={settings.theme}
						onchange={({ currentTarget }) =>
							save({ theme: currentTarget.value as Schemas['Theme'] })}
					>
						<option value="system">{t('Como mi equipo')}</option>
						<option value="light">{t('Claro')}</option>
						<option value="dark">{t('Oscuro')}</option>
					</select>
				</label>
			</div>
		</section>

		<section class="card card-body form">
			<h2 class="section-title">{t('Avisos')}</h2>
			<label class="checkbox-row">
				<input
					type="checkbox"
					checked={settings.email_notifications}
					onchange={({ currentTarget }) => save({ email_notifications: currentTarget.checked })}
				/>
				{t('Enviarme los avisos por correo')}
			</label>
			<label class="checkbox-row">
				<input
					type="checkbox"
					checked={settings.desktop_alerts}
					onchange={({ currentTarget }) => setDesktop(currentTarget.checked)}
				/>
				{t('Mostrar avisos en el escritorio cuando no estoy en el panel')}
			</label>
			<label class="checkbox-row">
				<input
					type="checkbox"
					checked={settings.sound_enabled}
					onchange={({ currentTarget }) => save({ sound_enabled: currentTarget.checked })}
				/>
				{t('Reproducir sonidos')}
			</label>
			{#if settings.sound_enabled}
				<label class="field volume">
					<span class="field-label">{t('Volumen')}</span>
					<input
						type="range"
						min="0"
						max="1"
						step="0.1"
						value={settings.sounds.volume ?? 0}
						onchange={({ currentTarget }) => save({ sounds: { volume: +currentTarget.value } })}
					/>
				</label>
				<div class="form-grid">
					{#each events as { key, label } (key)}
						<label class="field">
							<span class="field-label">{label}</span>
							<span class="sound">
								<select
									class="select"
									value={settings.sounds.events?.[key] ?? 'none'}
									onchange={({ currentTarget }) => setSound(key, currentTarget.value as Sound)}
								>
									{#each Object.entries(soundNames()) as [value, name] (value)}
										<option {value}>{name}</option>
									{/each}
								</select>
								<button
									class="btn btn-ghost btn-icon"
									type="button"
									aria-label={t('Escuchar: {name}', { name: label })}
									onclick={() =>
										play(settings.sounds.events?.[key] ?? 'none', settings.sounds.volume ?? 0)}
								>
									<Volume2 size={16} />
								</button>
							</span>
						</label>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>

<style>
	.person {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-5);
	}

	.person div {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.person .actions {
		flex-direction: row;
		gap: var(--space-2);
		margin-top: var(--space-2);
	}

	.account {
		margin-left: auto;
	}

	label.btn {
		position: relative;
	}

	label.btn:focus-within {
		box-shadow: 0 0 0 3px var(--accent-ring);
	}

	.busy {
		opacity: 0.55;
	}

	.volume {
		max-width: 260px;
	}

	.volume input {
		accent-color: var(--accent);
	}

	.sound {
		display: flex;
		gap: var(--space-1);
	}

	@media (max-width: 768px) {
		.account {
			margin-left: 0;
		}
	}
</style>
