<script lang="ts">
	import LiveUpdates from '#lib/ui/LiveUpdates.svelte';
	import Sidebar from '#lib/ui/Sidebar.svelte';
	import Topbar from '#lib/ui/Topbar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let menuOpen = $state(false);
</script>

<LiveUpdates />
<div class="shell">
	<Sidebar bind:open={menuOpen} />
	<div class="workspace">
		<Topbar onmenu={() => (menuOpen = true)} />
		<main>{@render children()}</main>
	</div>
</div>

<style>
	.shell {
		display: flex;
		height: 100%;
	}

	.workspace {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	main {
		flex: 1;
		overflow-y: auto;
	}
</style>
