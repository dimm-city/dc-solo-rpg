<script>
	import { GameLayout } from '@dimm-city/ui/game';

	let { children } = $props();
</script>

<GameLayout>
	{@render children()}
</GameLayout>
