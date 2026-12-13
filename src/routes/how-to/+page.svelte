<script>
	import { resolve } from '$app/paths';
	import { appPath } from '#lib/configuration/appPath.js';
	import { AmbientBackground, StaticPage } from '@dimm-city/ui/game';
	import GameGuide from '#lib/components/GameGuide.svelte';
</script>

<svelte:head>
	<title>Game Guide · Dream Console</title>
</svelte:head>

<!-- Behind the page: the motes show in the gaps, never over a button, card or prose (visual-layout-s-08) -->
<AmbientBackground --dcg-z-ambient="-1" />

<StaticPage title="Game Guide" backHref={resolve(appPath('/'))}>
	<GameGuide level={2} />
</StaticPage>
