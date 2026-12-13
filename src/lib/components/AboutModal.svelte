<script>
	/**
	 * AboutModal - About information for the application
	 * The library's Dialog; the text lives in AboutContent.svelte (also the body of /about)
	 */
	import { Dialog } from '@dimm-city/ui/game';
	import AboutContent from './AboutContent.svelte';

	let { isOpen = false, onclose, appVersion = '0.3.0' } = $props();
</script>

<Dialog open={isOpen} title="About" {onclose}>
	<AboutContent {appVersion} />
</Dialog>
