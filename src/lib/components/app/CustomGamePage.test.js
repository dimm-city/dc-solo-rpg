/**
 * CustomGamePage and the player a host passes: a host's guest (null, or no name) plays as
 * Guest instead of leaving the page on "Loading the game…", and a continued game takes the
 * name of the player the host names now.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { readFileSync } from 'fs';
import { join } from 'path';
import { gameState, createRunState } from '../../stores/gameStore.svelte.js';
import { initializeGame } from '../../stores/gameInit.js';
import { addCustomGame } from '../../stores/customGames.js';
import { logger } from '../../utils/logger.js';
import CustomGamePage from './CustomGamePage.svelte';

// The game itself is not under test: the page only has to start it
vi.mock('$lib/components/Game.svelte', () => ({ default: () => {} }));

const SLUG = 'ghost-in-the-machine';
const gameMarkdown = readFileSync(
	join(process.cwd(), 'static', 'games', `${SLUG}.game.md`),
	'utf-8'
);

describe('CustomGamePage', () => {
	let gameConfig;

	beforeEach(() => {
		localStorage.clear();
		vi.spyOn(logger, 'info').mockImplementation(() => {});
		Object.assign(gameState, createRunState(), { config: null, player: null, playerName: '' });
		gameConfig = addCustomGame(gameMarkdown, `${SLUG}.game.md`).gameConfig;
	});

	it.each([
		['no player', undefined],
		['null, a host’s guest', null],
		['an empty name', { name: '' }],
		['a blank name', { name: '   ' }]
	])('starts the game as Guest with %s', (_label, player) => {
		render(CustomGamePage, { slug: SLUG, player });

		expect(screen.getByTestId('game-page')).toBeInTheDocument();
		expect(screen.queryByText('Loading the game…')).toBeNull();
		expect(gameState.state).toBe('showIntro');
		expect(gameState.player).toEqual({ name: 'Guest' });
		expect(gameState.playerName).toBe('Guest');
	});

	it('starts the game under the name the host passes', () => {
		render(CustomGamePage, { slug: SLUG, player: { name: 'Ada Lovelace' } });

		expect(gameState.state).toBe('showIntro');
		expect(gameState.playerName).toBe('Ada Lovelace');
		expect(gameState.player.name).toBe('Ada Lovelace');
	});

	describe('a continued game (already loaded, as after Continue)', () => {
		beforeEach(() => {
			initializeGame(gameConfig, { name: 'Ada Lovelace' });
			gameState.state = 'startRound';
			gameState.round = 3;
		});

		it('takes the name of the player the host names now', () => {
			render(CustomGamePage, { slug: SLUG, player: { name: 'Grace Hopper' } });

			expect(gameState.playerName).toBe('Grace Hopper');
			expect(gameState.player.name).toBe('Grace Hopper');
			// Still the same run
			expect(gameState.state).toBe('startRound');
			expect(gameState.round).toBe(3);
		});

		it.each([
			['no player', undefined],
			['null', null],
			['a blank name', { name: ' ' }]
		])('keeps the name the save was started under with %s', (_label, player) => {
			render(CustomGamePage, { slug: SLUG, player });

			expect(gameState.playerName).toBe('Ada Lovelace');
			expect(gameState.player.name).toBe('Ada Lovelace');
			expect(gameState.round).toBe(3);
		});
	});
});
