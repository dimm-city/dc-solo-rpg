<script>
	/**
	 * DiceThemePicker - "Dice": pick how the dice look, from a small render of a d20 per theme.
	 * The library's DiceThemePicker in the library's Dialog; this file only passes the themes in
	 * and applies the choice at once.
	 * The previews (configuration/dicePreviews.js) were rendered once with the app's own dice-box.
	 */
	import { untrack } from 'svelte';
	import { Dialog, DiceThemePicker as Picker } from '@dimm-city/ui/game';
	import { getAllDiceThemes } from '../configuration/DiceThemes.js';
	import { gameState } from '../stores/gameStore.svelte.js';
	import {
		getDiceTheme as getSavedDiceKey,
		updateSettings
	} from '../stores/settingsStore.svelte.js';
	import { updateDiceTheme } from '../stores/diceStore.svelte.js';
	import { dicePreviews } from '../configuration/dicePreviews.js';

	let { isOpen = $bindable(false) } = $props();

	// 'default' is dice-box's white set, so the separate 'white' entry would be a duplicate
	const themes = getAllDiceThemes().filter((theme) => theme.key !== 'white');
	const nameOf = (theme) => (theme.key === 'default' ? 'White' : theme.name);
	const sameKey = (key) => (key === 'white' ? 'default' : key);

	const currentKey = () =>
		sameKey(gameState.config?.options?.dice?.key ?? getSavedDiceKey() ?? themes[0].key);
	let selectedKey = $state(currentKey());
	const options = themes.map((theme) => ({
		key: theme.key,
		name: nameOf(theme),
		preview: dicePreviews[theme.key]
	}));

	// The theme may have changed elsewhere (Settings) since the picker was last open
	$effect(() => {
		if (isOpen) selectedKey = untrack(currentKey);
	});

	function selectTheme(key) {
		const theme = themes.find((t) => t.key === key);

		// Update game config, the saved settings and the live dice box
		if (gameState.config) {
			gameState.config.options = { ...gameState.config.options, dice: theme };
		}
		updateSettings({ diceTheme: theme.key });
		updateDiceTheme(theme);
	}
</script>

<Dialog bind:open={isOpen} title="Dice theme">
	<Picker
		themes={options}
		bind:value={selectedKey}
		legend="How the dice look"
		onchange={selectTheme}
	/>
</Dialog>
