<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { appPath } from '#lib/configuration/appPath.js';
	import { ErrorScreen } from '@dimm-city/ui/game';
</script>

<svelte:head>
	<title>Signal lost · Dream Console</title>
</svelte:head>

<ErrorScreen
	homeHref={resolve(appPath('/'))}
	message={page.status === 404
		? 'There is nothing at this address.'
		: 'Something went wrong on the way here. Try again from the console.'}
/>
