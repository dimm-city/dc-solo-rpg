<script>
	/**
	 * AISettings - AI story summary settings in a dialog of their own.
	 *
	 * Built on the library's Dialog, so it is a real modal dialog: focus moves in and is trapped, and
	 * Escape closes only this dialog (SM-03). Like the game's other settings, changes apply when
	 * the dialog closes; "Test key" checks a key before the player leaves. Story mode shows the
	 * same form inside its AI summary dialog instead (StoryGenerationPanel).
	 */
	import { Dialog } from '@dimm-city/ui/game';
	import AISettingsForm from './story/AISettingsForm.svelte';

	let { isOpen = true, onclose = () => {} } = $props();

	let form = $state();

	async function saveAndClose() {
		await form?.save();
		onclose();
	}
</script>

<Dialog open={isOpen} title="AI settings" onclose={saveAndClose}>
	<AISettingsForm bind:this={form} />
</Dialog>
