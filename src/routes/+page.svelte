<script>
	import HomePage from '#lib/components/app/HomePage.svelte';

	/** @type {import('./$types').PageData} */
	let { data } = $props();

	// The signout action in +page.server.js: Auth.js signs out, then the page loads /signin
	function handleSignOut() {
		const form = document.createElement('form');
		form.method = 'POST';
		form.action = '?/signout';
		document.body.append(form);
		form.submit();
	}
</script>

<HomePage games={data.games} signedIn={!!data.session?.user} onsignout={handleSignOut} />
