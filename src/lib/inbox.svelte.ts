import { api, body } from './api/client';

/** Cuántos avisos llegaron desde la última vez que se abrió la bandeja. */
class Inbox {
	unseen = $state(0);

	async refresh() {
		this.unseen = (await body(api.GET('/v1/me/notifications/summary'))).data.unseen;
	}

	async see() {
		await body(
			api.PUT('/v1/me/notifications/seen/{channel}', { params: { path: { channel: 'inbox' } } })
		);
		this.unseen = 0;
	}
}

export const inbox = new Inbox();
