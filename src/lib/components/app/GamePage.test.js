/**
 * GamePage plays a game the host gives it: it starts the game as the player named (Guest for a
 * host's guest) and leaves a game already on screen as it is.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import { readFileSync } from 'fs';
import { join } from 'path';
import { gameState, createRunState } from '../../stores/gameStore.svelte.js';
import { gameConfigOf } from '../../stores/gameConfig.js';
import { parseGameFile } from '../../parsers/markdownParser.js';
import { logger } from '../../utils/logger.js';
import GamePage from './GamePage.svelte';

// The game itself is not under test: the page only has to start it
vi.mock('#lib/components/Game.svelte', () => ({ default: () => {} }));

const SLUG = 'ghost-in-the-machine';
const game = gameConfigOf(
	parseGameFile(readFileSync(join(process.cwd(), 'static', 'games', `${SLUG}.game.md`), 'utf-8')),
	SLUG
);

describe('GamePage', () => {
	beforeEach(() => {
		localStorage.clear();
		vi.spyOn(logger, 'info').mockImplementation(() => {});
		Object.assign(gameState, createRunState(), { config: null, player: null, playerName: '' });
	});

	it('makes a config that is no uploaded game', () => {
		expect(game.slug).toBe(SLUG);
		expect(game.loaded).toBe(true);
		expect(game.isCustom).toBeUndefined();
		expect(game.deck).toHaveLength(52);
	});

	it('starts the game as the player named', () => {
		render(GamePage, { game, player: { name: 'Ada' } });
		expect(gameState.config.slug).toBe(SLUG);
		expect(gameState.playerName).toBe('Ada');
	});

	it('starts the game as Guest for a host’s guest', () => {
		render(GamePage, { game, player: null });
		expect(gameState.playerName).toBe('Guest');
	});

	it('leaves a game already on screen, under the name the host gives now', () => {
		render(GamePage, { game, player: { name: 'Ada' } });
		gameState.tokens = 3;
		render(GamePage, { game, player: { name: 'Bea' } });
		expect(gameState.tokens).toBe(3);
		expect(gameState.playerName).toBe('Bea');
	});
});
