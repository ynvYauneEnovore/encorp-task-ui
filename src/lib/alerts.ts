import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { api, body } from './api/client';
import { destination, headline } from './notices';
import { preferences } from './preferences.svelte';
import { session } from './session.svelte';
import { play } from './sounds';

/** Suena y, con la pestaña oculta, muestra el aviso en el escritorio. */
export async function alertAbout(type: string) {
	const settings = preferences.current;
	if (!settings) return;
	const event = type === 'MENTION' ? 'mention' : type === 'CLOSED_BY_COMMIT' ? 'commit' : 'task';
	if (settings.sound_enabled) {
		play(settings.sounds.events?.[event] ?? 'none', settings.sounds.volume ?? 0);
	}
	if (!settings.desktop_alerts || !document.hidden || !desktopAllowed()) return;
	const { data } = await body(
		api.GET('/v1/me/notifications', { params: { query: { limit: 1, unread: true } } })
	);
	if (data.length === 0) return;
	const [notice] = data;
	const { tenant_id } = notice;
	const popup = new Notification(headline(notice), {
		body: notice.task_title ?? '',
		icon: '/favicon.svg',
		tag: notice.id
	});
	popup.onclick = () => {
		window.focus();
		popup.close();
		if (tenant_id) session.choose(tenant_id);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- ya viene resuelta
		void goto(destination(notice) ?? resolve('/(panel)/notifications'));
	};
}

/** Safari en iPhone no tiene avisos de escritorio fuera de una aplicación instalada. */
export const desktopAllowed = () =>
	'Notification' in window && Notification.permission === 'granted';

export async function askDesktop(): Promise<boolean> {
	return 'Notification' in window && (await Notification.requestPermission()) === 'granted';
}
