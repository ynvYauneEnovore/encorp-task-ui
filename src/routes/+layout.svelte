<script lang="ts">
	import '@fontsource-variable/inter';
	import '../app.css';
	import '../ui.css';
	import { language } from '#lib/i18n/index.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		document.documentElement.lang = language.locale;
	});
</script>

<div id="screen">{@render children()}</div>

<style>
	#screen {
		height: 100%;
	}
</style>
