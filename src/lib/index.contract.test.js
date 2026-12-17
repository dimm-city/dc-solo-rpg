import { describe, expect, it } from 'vitest';
import * as solo from './index.js';

// The website embeds the Solo RPG through these five exports (dimm-city-web's /solo routes).
// Every release keeps them: a change here breaks the site's /solo pages.
describe('the exports the website embeds', () => {
	it('keeps AppShell, configureSoloRpg, HomePage, CustomGamePage and gameState', () => {
		expect(typeof solo.AppShell).toBe('function');
		expect(typeof solo.configureSoloRpg).toBe('function');
		expect(typeof solo.HomePage).toBe('function');
		expect(typeof solo.CustomGamePage).toBe('function');
		expect(solo.gameState).toBeTypeOf('object');
	});

	// A host's own games: the site reads the file and gives the page the game
	it('keeps GamePage, gameConfigOf and parseGameFile', () => {
		expect(typeof solo.GamePage).toBe('function');
		expect(typeof solo.gameConfigOf).toBe('function');
		expect(typeof solo.parseGameFile).toBe('function');
	});
});
