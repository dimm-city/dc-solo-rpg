<script>
	import { resolve } from '$app/paths';
	import { appPath } from '#lib/configuration/appPath.js';
	import { AmbientBackground, StaticPage } from '@dimm-city/ui/game';
	import AboutContent from '#lib/components/AboutContent.svelte';
</script>

<svelte:head>
	<title>About · Dream Console</title>
</svelte:head>

<!-- Behind the page: the motes show in the gaps, never over a button, card or prose (visual-layout-s-08) -->
<AmbientBackground --dcg-z-ambient="-1" />

<StaticPage title="About" backHref={resolve(appPath('/'))}>
	<AboutContent level={2} />
</StaticPage>
