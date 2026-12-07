<script>
	import GameLayout from '$lib/components/app/GameLayout.svelte';

	let { children } = $props();
</script>

<GameLayout>
	{@render children()}
</GameLayout>
