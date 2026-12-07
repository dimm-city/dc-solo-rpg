/**
 * HomePage with no built-in games, a host's case: the games list says that it is looking for
 * games, why it found none, or that there are none, instead of staying blank. Also the host's
 * `bar` snippet, shown at the top of the games list.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { readFileSync } from 'fs';
import { join } from 'path';
import { resetGameSources, seedDefaultSources } from '../../stores/gameSources.svelte.js';
import { SPLASH_KEY } from '../../utils/instructionsStorage.js';
import { logger } from '../../utils/logger.js';
import HomePage from './HomePage.svelte';

// jsdom has no Web Animations API (the view fades in): a stand-in that finishes at once
vi.hoisted(() => {
	Element.prototype.animate = function () {
		const animation = {
			onfinish: null,
			currentTime: 0,
			effect: { getComputedTiming: () => ({ progress: 1 }) },
			cancel() {},
			finish() {},
			play() {},
			pause() {}
		};
		setTimeout(() => animation.onfinish?.(), 0);
		return animation;
	};
});

vi.mock('$app/navigation', () => ({ goto: vi.fn(async () => {}) }));

const gameMarkdown = readFileSync(
	join(process.cwd(), 'static', 'games', 'ghost-in-the-machine.game.md'),
	'utf-8'
);
const RAW =
	'https://raw.githubusercontent.com/dimm-city/solo-rpg-games/main/ghost-in-the-machine.game.md';
const listing = () =>
	new Response(
		JSON.stringify([
			{
				name: 'ghost-in-the-machine.game.md',
				path: 'ghost-in-the-machine.game.md',
				sha: 'abc',
				type: 'file',
				download_url: RAW
			}
		]),
		{ status: 200, headers: { etag: '"e1"' } }
	);
const rateLimited = () =>
	new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } });

/** GitHub answers the default source's listing with `answer()`, once `release()` is called */
function stubGitHub(answer) {
	let release;
	const held = new Promise((resolve) => (release = resolve));
	vi.stubGlobal(
		'fetch',
		vi.fn(async (url) => {
			if (url === RAW) return new Response(gameMarkdown);
			await held;
			return answer();
		})
	);
	return release;
}

const empty = () => screen.queryByTestId('games-empty');
const cards = () => document.querySelectorAll('[data-testid^="game-card-"]');

describe('HomePage without built-in games', () => {
	beforeEach(() => {
		localStorage.clear();
		// A returning visitor: straight to the games
		localStorage.setItem(SPLASH_KEY, 'true');
		localStorage.setItem('dc-solo-rpg:instructions-seen', 'true');
		sessionStorage.setItem('migrationComplete', 'true');
		resetGameSources();
		vi.spyOn(logger, 'info').mockImplementation(() => {});
		vi.spyOn(logger, 'warn').mockImplementation(() => {});
		// jsdom has no IndexedDB: every game reads as having no save, and the storage says so
		vi.spyOn(logger, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('says it is looking for games while the default source is checked, then lists them', async () => {
		seedDefaultSources();
		const release = stubGitHub(listing);
		render(HomePage);

		await waitFor(() => expect(empty()).toHaveTextContent('Looking for games…'));
		expect(empty()).toHaveAttribute('role', 'status');
		expect(cards()).toHaveLength(0);

		release();
		await waitFor(() => expect(cards()).toHaveLength(1));
		expect(empty()).toBeNull();
	});

	it('says why there are no games when the source could not be read, and what to do', async () => {
		seedDefaultSources();
		stubGitHub(rateLimited)();
		render(HomePage);

		await waitFor(() =>
			expect(empty()).toHaveTextContent(
				"GitHub's hourly request limit for this network is used up; it checks again in an hour. Upload a game file from the menu to play now."
			)
		);
		expect(cards()).toHaveLength(0);
	});

	it('says there are no games when there is no source and no upload', async () => {
		stubGitHub(listing)();
		render(HomePage);

		await waitFor(() =>
			expect(empty()).toHaveTextContent(
				'No games yet. Upload a game file from the menu, or add a game source in Settings.'
			)
		);
	});

	it('shows no such line when the host has built-in games', async () => {
		stubGitHub(listing)();
		render(HomePage, { games: [{ slug: 'built-in', title: 'Built In' }] });

		await waitFor(() => expect(cards()).toHaveLength(1));
		expect(empty()).toBeNull();
	});

	it('renders the host’s bar first in the games list', async () => {
		stubGitHub(listing)();
		const bar = createRawSnippet(() => ({
			render: () => '<nav data-testid="host-bar">Back to the site</nav>'
		}));
		render(HomePage, { bar });

		const home = await screen.findByTestId('home-page');
		expect(home.firstElementChild).toBe(screen.getByTestId('host-bar'));
	});
});
