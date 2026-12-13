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
	message={page.status === 400
		? `The game file for “${page.params.slug}” could not be read.`
		: `We couldn't find a game called “${page.params.slug}”.`}
/>
