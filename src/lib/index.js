// Reexport your entry components here
// The whole app, for a host that mounts it under a path (see "Embedding the app" in README.md)
export { configureSoloRpg } from './configuration/appPath.js';
export { default as AppShell } from './components/app/AppShell.svelte';
export { default as HomePage } from './components/app/HomePage.svelte';
export { default as CustomGamePage } from './components/app/CustomGamePage.svelte';
export { default as GamePage } from './components/app/GamePage.svelte';
export { default as Game } from './components/Game.svelte';
export { default as GameSelector } from './components/GameSelector.svelte';
export { default as Splash } from './components/Splash.svelte';
export { default as BrowseGames } from './components/BrowseGames.svelte';
export { default as StoryMode } from './components/StoryMode.svelte';
export { default as StoryRound } from './components/StoryRound.svelte';
export { default as AudioPlayer } from './components/AudioPlayer.svelte';
export { default as StoryGenerationPanel } from './components/StoryGenerationPanel.svelte';
export { default as AISettings } from './components/AISettings.svelte';
export { gameState, getCurrentScreen, getGameStats } from './stores/gameStore.svelte.js';
export * from './stores/gameActions.svelte.js';
export {
	getAudioSettings,
	getGameplaySettings,
	updateAudioSettings,
	updateGameplaySettings,
	resetSettings as resetAudioSettings
} from './stores/audioStore.svelte.js';
export {
	hasSavedGame,
	getSaveMetadata,
	loadAllSaves,
	getStorageStats,
	migrateFromLocalStorage,
	clearLocalStorageSaves,
	saveAIStory,
	loadAIStory,
	hasAIStory,
	deleteAIStory
} from './stores/indexedDBStorage.js';
export {
	getCustomGames,
	getCustomGame,
	addCustomGame,
	removeCustomGame
} from './stores/customGames.js';
export { parseGameFile, ValidationError } from './parsers/markdownParser.js';
export { gameConfigOf } from './stores/gameConfig.js';
export {
	loadAISettings,
	saveAISettings,
	loadTTSSettings,
	saveTTSSettings,
	isAIConfigured,
	clearAISettings
} from './services/aiSettings.js';
export { generateStory, estimateTokens } from './services/storyGeneration.js';
export {
	generateAudioNarration,
	getAvailableVoices,
	isTTSAvailable
} from './services/textToSpeech.js';
