<script lang="ts">
	let {
		variant = 'horizontal',
		height = 18
	}: { variant?: 'horizontal' | 'mark'; height?: number } = $props();
</script>

<span class="logo" role="img" aria-label="WORKER" style:height="{height}px">
	<img class="light" src="/brand/logo-{variant}-light.svg" alt="" />
	<img class="dark" src="/brand/logo-{variant}-dark.svg" alt="" />
</span>

<style>
	.logo {
		display: inline-flex;
		flex-shrink: 0;
	}

	img {
		height: 100%;
	}

	.dark,
	:global([data-theme='dark']) .light {
		display: none;
	}

	:global([data-theme='dark']) .dark {
		display: block;
	}
</style>
