<script>
	/**
	 * GamePage - plays a game the host site gives it, full screen: one of the site's own games,
	 * whose file the site read (and may have kept from a reader who does not have it).
	 *
	 * @prop {object} game The game, as `gameConfigOf(parseGameFile(text), slug)` makes it
	 * @prop {{ name: string } | null} [player] Who is playing. Left out, null or without a name:
	 *   a guest
	 */
	import Game from '#lib/components/Game.svelte';
	import { initializeGame } from '#lib/stores/gameInit.js';
	import { gameState } from '#lib/stores/gameStore.svelte.js';
	import { getAllDiceThemes } from '#lib/configuration/DiceThemes.js';
	import { onMount } from 'svelte';
	import { GameLayout } from '@dimm-city/ui/game';

	/** @type {{ game: any, player?: { name: string } | null }} */
	let { game, player } = $props();

	/** The host named a player (a host's guest is null, or has no name) */
	const named = $derived(Boolean(player?.name?.trim()));
	const who = $derived(named ? player : { name: 'Guest' });

	const availableDiceThemes = getAllDiceThemes();

	onMount(() => {
		// Only initialize if the game isn't already loaded (e.g., from resume)
		const isAlreadyLoaded =
			gameState.config?.slug === game.slug && gameState.config?.loaded === true;

		if (!isAlreadyLoaded) {
			initializeGame(game, who);
		} else if (named) {
			// A continued game is played under the name the host gives now
			gameState.player = who;
			gameState.playerName = who.name;
		}
	});
</script>

<svelte:head>
	<title>{game.title} · Dream Console</title>
</svelte:head>

<GameLayout>
	<div class="game-page" data-testid="game-page">
		<Game systemSettings={{ player: who, availableDiceThemes }} />
	</div>
</GameLayout>

<style>
	.game-page {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
</style>
