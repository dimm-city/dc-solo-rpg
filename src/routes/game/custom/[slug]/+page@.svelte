<script>
	import { page } from '$app/stores';
	import CustomGamePage from '$lib/components/app/CustomGamePage.svelte';
</script>

<!-- +page@: CustomGamePage brings the full-screen game layout itself, so this page takes only
     the root layout and skips game/+layout.svelte -->
<CustomGamePage slug={$page.params.slug} />
