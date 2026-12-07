<script>
	import { signOut } from '@auth/sveltekit/client';
	import HomePage from '$lib/components/app/HomePage.svelte';

	/** @type {import('./$types').PageData} */
	let { data } = $props();

	async function handleSignOut() {
		await signOut({ callbackUrl: '/signin' });
	}
</script>

<HomePage games={data.games} signedIn={!!data.session?.user} onsignout={handleSignOut} />
