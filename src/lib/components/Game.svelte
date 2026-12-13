<script>
	import { onMount } from 'svelte';
	import { gameState } from '../stores/gameStore.svelte.js';
	import { initializeAudioStore } from '../stores/audioStore.svelte.js';
	import NeuralBackground from './NeuralBackground.svelte';
	import GameScreen from './GameScreen.svelte';
	import HelpModal from './HelpModal.svelte';

	let {
		systemSettings = $bindable({}),
		ongameover = () => {},
		onexitgame = () => {},
		onfailurecheckcompleted = () => {},
		onjournalsaved = () => {}
	} = $props();

	const gameStylesheet = $derived(gameState.stylesheet);
	const currentScreen = $derived(gameState.state);

	let showHelpModal = $state(false);

	function handleHelpClose() {
		showHelpModal = false;
	}

	// ✅ IMPROVED: Use onMount for one-time initialization (clearer intent)
	onMount(async () => {
		await initializeAudioStore();
	});

	// React to screen changes for callbacks
	$effect(() => {
		if (currentScreen == 'gameOver') {
			ongameover(gameState.state);
		} else if (currentScreen == 'exitGame') {
			onexitgame(gameState.state);
		}
	});
</script>

<svelte:head>
	<link rel="stylesheet" href={gameStylesheet} />
</svelte:head>
<div
	class="dc-game-container dc-game-bg"
	class:modal-active={showHelpModal}
	data-testid="game-container"
>
	<NeuralBackground />
	<GameScreen {systemSettings} {onfailurecheckcompleted} {onjournalsaved} bind:showHelpModal />
</div>

<!-- Help Modal rendered at game container level -->
<HelpModal isOpen={showHelpModal} onclose={handleHelpClose} />

<style>
	:root {
		--solo-default-font-family: inherit;
		--solo-default-text-color: inherit;
		--solo-default-border-radius: 0.5rem;
		--solo-default-padding: 0.25rem;
		--solo-default-boxshadow: 0 2px 5px rgba(0, 0, 0, 0.1);

		--solo-default-game-bg: rgba(145, 177, 248);
		--solo-default-container-bg: rgba(255, 255, 255, 0.3);

		--solo-button-bg: #1387b9;
		--solo-accent-color: rgb(58, 159, 199);
		--solo-toolbar-height: 3rem;
		--solo-header-block-margin: 0.25rem;

		--solo-dice-roller-bg: #cccfd1;

		--solo-card-border: 1px solid #000000;
		--solo-card-border-radius: 1rem;
		--solo-card-back-color: white;
		--solo-card-back-bg: #1387b9;
		--solo-card-front-bg: rgb(235, 235, 235);
		--solo-card-front-color: inherit;

		--solo-status-display-padding: var(--solo-default-padding);
		--solo-success-token-stroke: var(--solo-default-text-color);
		--solo-success-token-fill: var(--solo-accent-color);
		--solo-failure-token-stroke: var(--solo-card-back-bg);
		--solo-failure-token-fill: var(--solo-accent-color);
	}

	.dc-game-container {
		display: grid;
		height: 100%;
		width: 100%; /* CRITICAL: Take full parent width */
		max-width: 100%; /* CRITICAL: Prevent horizontal overflow */
		min-width: 0; /* CRITICAL: Allow grid to shrink horizontally */
		min-height: 0; /* CRITICAL: Allow grid to shrink below content size */
		grid-template-rows: 100%; /* Constrain grid row to parent height */
		box-sizing: border-box;
		font-family: var(--solo-default-font-family);
		color: var(--solo-default-text-color);
		overflow: hidden; /* CRITICAL: Prevent all scrolling */
		position: relative; /* Position context for the neural background */
		/* Own stacking context: the neural background (z-index -1) paints above this
		   container's background and below every screen, without forcing a position on them.
		   Fixed and absolute children (modals, the live region) keep their own positioning. */
		isolation: isolate;
		--neural-z: -1;
	}

	/* CRITICAL: Disable all pointer events when modal is active */
	/* This prevents clicking through the modal backdrop to game content */
	.dc-game-container.modal-active {
		pointer-events: none;
	}
	.dc-game-container {
		border-radius: var(--solo-default-border-radius);
	}

	/* Screen-specific styles moved to GameScreen.svelte */
	:global(.dc-game-bg) {
		background: var(--solo-default-game-bg);
	}
	:global(.dc-game-container select, .dc-game-container input, .dc-game-container textarea) {
		color: var(--solo-default-text-color);
		background: var(--solo-default-game-bg);
		font-family: var(--solo-default-font-family);
	}
	/* Never inside a dialog: the library's Dialog stays in the container (the old modals were
	   moved to <body>), and its buttons and the settings rows keep their own look */
	:global(
		.dc-game-container button:not([data-dc='button'], dialog *),
		.dc-game-container button:not([data-dc='button'], dialog *):hover,
		.dc-game-container button:not([data-dc='button'], dialog *):focus-visible
	) {
		background: var(--solo-button-bg);
		color: var(--solo-button-color);
		text-shadow: none;
		font-family: var(--solo-default-font-family);
	}

	/* Animations and media queries remain global for all screens */
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	/* Enter: the 200ms token with an ease-out (was 350ms ease-in) */
	:global(.dc-fade-in) {
		animation: fadeIn var(--dur-enter, 200ms) var(--ease-enter, ease-out);
	}

	/* Allow overflow on mobile for toolbar elements to appear above toolbar */
	@media (max-width: 450px) or (max-height: 600px) {
		.dc-game-container {
			overflow: visible;
		}
	}
</style>
