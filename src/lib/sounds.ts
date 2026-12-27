import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';

export type Sound = Schemas['Sound'];

/** Frecuencia en Hz, inicio y duración en segundos. */
type Tone = [frequency: number, start: number, length: number];

interface Voice {
	wave: OscillatorType;
	tones: Tone[];
}

/** Se generan al momento: no hay archivos de audio que descargar. */
const voices: Record<Exclude<Sound, 'none'>, Voice> = {
	chime: {
		wave: 'sine',
		tones: [
			[880, 0, 0.5],
			[1318, 0.12, 0.6]
		]
	},
	bubble: {
		wave: 'sine',
		tones: [
			[420, 0, 0.12],
			[640, 0.08, 0.14]
		]
	},
	marimba: {
		wave: 'triangle',
		tones: [
			[523, 0, 0.25],
			[659, 0.1, 0.25],
			[784, 0.2, 0.35]
		]
	},
	bell: {
		wave: 'sine',
		tones: [
			[1046, 0, 0.9],
			[2093, 0, 0.5]
		]
	},
	pop: { wave: 'sine', tones: [[520, 0, 0.09]] },
	drop: {
		wave: 'sine',
		tones: [
			[700, 0, 0.12],
			[440, 0.1, 0.25]
		]
	},
	glass: {
		wave: 'sine',
		tones: [
			[1568, 0, 0.6],
			[2349, 0.05, 0.4]
		]
	},
	success: {
		wave: 'triangle',
		tones: [
			[523, 0, 0.15],
			[784, 0.13, 0.4]
		]
	},
	tick: { wave: 'square', tones: [[1200, 0, 0.03]] },
	classic: {
		wave: 'triangle',
		tones: [
			[660, 0, 0.2],
			[660, 0.25, 0.3]
		]
	}
};

export const soundNames = (): Record<Sound, string> => ({
	none: t('Sin sonido'),
	chime: t('Campanilla'),
	bubble: t('Burbuja'),
	marimba: t('Marimba'),
	bell: t('Campana'),
	pop: t('Pop'),
	drop: t('Gota'),
	glass: t('Cristal'),
	success: t('Logro'),
	tick: t('Tic'),
	classic: t('Clásico')
});

let context: AudioContext | undefined;

export function play(sound: Sound, volume: number) {
	if (sound === 'none' || volume === 0) return;
	context ??= new AudioContext();
	// El navegador lo tiene en pausa hasta que la persona toca la página.
	void context.resume();
	const { wave, tones } = voices[sound];
	const now = context.currentTime;
	for (const [frequency, start, length] of tones) {
		const oscillator = context.createOscillator();
		const gain = context.createGain();
		oscillator.type = wave;
		oscillator.frequency.value = frequency;
		gain.gain.setValueAtTime(volume * 0.3, now + start);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
		oscillator.connect(gain).connect(context.destination);
		oscillator.start(now + start);
		oscillator.stop(now + start + length);
	}
}
