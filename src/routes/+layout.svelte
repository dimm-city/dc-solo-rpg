<script>
	import AppShell from '$lib/components/app/AppShell.svelte';

	let { children, data } = $props();
</script>

<svelte:head>
	<link rel="icon" href={data.icon || '/d20-150.png'} />
</svelte:head>

<AppShell>
	{@render children()}
</AppShell>
