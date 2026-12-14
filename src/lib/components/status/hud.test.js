/**
 * HUD tests: one row, mirrored around the middle (Stability, Kings, Roll, Cards, Aces,
 * Tokens), every cell the same three rows (label, value, foot). Stability n/20 and its tiers,
 * Kings n/4 with the ignite and the fourth-King finale, the last roll on a seven-segment
 * display with the Lucid and Surreal icons under it, cards left over a meter, Aces n/4 with a
 * pip per suit, and Tokens n/N over a bar, locked until the Ace of Hearts.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/svelte';

import { gameState } from '../../stores/gameStore.svelte.js';
import { diceState } from '../../stores/diceStore.svelte.js';
import {
	stabilityTier,
	stabilityTone,
	describeTwoDiceRoll,
	acesSummary,
	aceSuits,
	fourAcesRule,
	tokenMeter,
	rollModifiers,
	kingsTier,
	acesTier,
	tokensTier,
	acesSpoken,
	acesTooltip,
	tokensSpoken
} from './hudTiers.js';
import StatusHUD from './StatusHUD.svelte';

const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();

beforeEach(() => {
	gameState.tower = 20;
	gameState.tokens = 10;
	gameState.kingsRevealed = 0;
	gameState.acesRevealed = 0;
	gameState.aceOfHeartsRevealed = false;
	gameState.diceRoll = 0;
	gameState.isLucid = false;
	gameState.isSurreal = false;
	gameState.pendingUpdates.kingsChange = null;
	gameState.pendingUpdates.aceChange = null;
	gameState.deck = new Array(52).fill({});
	gameState.log = [];
	gameState.config = null;
	diceState.lastRoll = null;
	diceState.isRolling = false;
	diceState.staticRoll = null;
});

const ace = (suit) => ({ card: 'A', suit });
const lit = (cell) => [...cell.querySelectorAll('.pip.lit')].map((pip) => pip.dataset.suit);

afterEach(() => {
	vi.useRealTimers();
});

describe('hudTiers', () => {
	it('maps stability to four tiers', () => {
		expect(stabilityTier(20)).toBe('steady');
		expect(stabilityTier(16)).toBe('steady');
		expect(stabilityTier(15)).toBe('caution');
		expect(stabilityTier(11)).toBe('caution');
		expect(stabilityTier(10)).toBe('danger');
		expect(stabilityTier(5)).toBe('danger');
		expect(stabilityTier(4)).toBe('critical');
		expect(stabilityTier(0)).toBe('critical');
	});

	it('maps stability to three tones for the library HUD', () => {
		expect(stabilityTone(20)).toBe('success');
		expect(stabilityTone(16)).toBe('success');
		expect(stabilityTone(15)).toBe('warning');
		expect(stabilityTone(5)).toBe('warning');
		expect(stabilityTone(4)).toBe('danger');
		expect(stabilityTone(0)).toBe('danger');
	});

	it('reads Kings, Aces and Tokens tiers and their spoken words', () => {
		expect(kingsTier(2)).toBe('calm');
		expect(kingsTier(3)).toBe('urgent');
		expect(acesTier({ count: 0 })).toBe('none');
		expect(acesTier({ count: 2 })).toBe('locked');
		expect(acesTier({ count: 2, heartsAce: true })).toBe('two');
		expect(acesTier({ count: 4, fourthWins: true })).toBe('final');
		expect(tokensTier({ tokens: 5 })).toBe('locked');
		expect(tokensTier({ unlocked: true, tokens: 2 })).toBe('near');
		expect(tokensTier({ unlocked: true, tokens: 0 })).toBe('clear');
		expect(acesSpoken({ count: 2, heartsAce: true })).toBe(
			'Aces 2 of 4, Salvation needs 14 or more'
		);
		expect(acesTooltip({ count: 0 })).toBe('Each Ace makes Salvation easier');
		expect(tokensSpoken({ unlocked: true, tokens: 4, start: 10 })).toBe(
			'Tokens 4 of 10 left, halfway there'
		);
	});

	it('names the die that counted on a 2d20 roll, and nothing for a stale roll', () => {
		const lucid = { rolls: [15, 6], finalValue: 15, isLucid: true, isSurreal: false };
		expect(describeTwoDiceRoll(lucid, 15)).toBe('high of 15, 6');
		expect(
			describeTwoDiceRoll({ ...lucid, isLucid: false, isSurreal: true, finalValue: 6 }, 6)
		).toBe('low of 15, 6');
		expect(describeTwoDiceRoll(null, 4)).toBeNull();
		expect(describeTwoDiceRoll(lucid, 9)).toBeNull();
	});

	it('says what Salvation needs for each Ace count', () => {
		expect(acesSummary(0)).toEqual({ count: 0, need: null });
		expect(acesSummary(1)).toEqual({ count: 1, need: '17+' });
		expect(acesSummary(2)).toEqual({ count: 2, need: '14+' });
		expect(acesSummary(3)).toEqual({ count: 3, need: '11+' });
		expect(acesSummary(4)).toEqual({ count: 4, need: 'all' });
		expect(acesSummary(7).count).toBe(4);
	});

	it('says what all four Aces mean by difficulty: the final check on Easy, else a Stability check per Salvation', () => {
		const at = (difficulty) => ({ config: { options: { difficulty } } });
		const automatic = 'each Salvation is a Stability check; hold on and a Token comes off';
		expect(fourAcesRule(at(0))).toBe('survive the final Stability check and you escape');
		expect(fourAcesRule(at(1))).toBe(automatic);
		expect(fourAcesRule(at(2))).toBe(automatic);
		// Anything else reads as Normal
		expect(fourAcesRule(at(undefined))).toBe(automatic);
		expect(fourAcesRule(at(7))).toBe(automatic);
		expect(fourAcesRule(null)).toBe(automatic);
	});

	it('lights the Aces by suit, the Ace of Hearts first, and always agrees with the count', () => {
		expect(aceSuits({ count: 0 }).map((pip) => pip.suit)).toEqual([
			'hearts',
			'spades',
			'diamonds',
			'clubs'
		]);
		expect(aceSuits({ count: 0 }).some((pip) => pip.lit)).toBe(false);
		// From the cards drawn (the log includes a card still on screen)
		const drawn = aceSuits({
			count: 2,
			log: [ace('clubs'), { card: '7', suit: 'hearts' }, ace('spades')]
		});
		expect(drawn.filter((pip) => pip.lit).map((pip) => pip.suit)).toEqual(['spades', 'clubs']);
		// Easy mode takes the Ace of Hearts out of the deck and counts it as found
		const easy = aceSuits({ count: 1, aceOfHeartsRevealed: true, log: [] });
		expect(easy.filter((pip) => pip.lit).map((pip) => pip.suit)).toEqual(['hearts']);
		// A state that knows only the count lights the other suits in order
		const forced = aceSuits({ count: 3, aceOfHeartsRevealed: true });
		expect(forced.filter((pip) => pip.lit).map((pip) => pip.suit)).toEqual([
			'hearts',
			'spades',
			'diamonds'
		]);
	});

	it('reads the token bar as tokens left out of the start, full and over past it (Hard)', () => {
		expect(tokenMeter(10, 10)).toEqual({ fraction: 1, over: 0 });
		expect(tokenMeter(7, 10)).toEqual({ fraction: 0.7, over: 0 });
		expect(tokenMeter(0, 10)).toEqual({ fraction: 0, over: 0 });
		expect(tokenMeter(12, 10)).toEqual({ fraction: 1, over: 2 });
		expect(tokenMeter(-1, 10).fraction).toBe(0);
		expect(tokenMeter(5, 0).fraction).toBe(0.5); // no start: the default 10
	});

	it('always gives both roll modifiers, each on or off, with the state in its label', () => {
		const off = rollModifiers({ isLucid: false, isSurreal: false });
		expect(off.map((m) => [m.kind, m.on])).toEqual([
			['lucid', false],
			['surreal', false]
		]);
		expect(off[0].label).toBe('Lucid: off');
		expect(off[1].label).toBe('Surreal: off');
		const lucid = rollModifiers({ isLucid: true });
		expect(lucid[0]).toEqual({
			kind: 'lucid',
			on: true,
			label: 'Lucid: your next roll uses two dice and keeps the higher.'
		});
		expect(lucid[1].on).toBe(false);
		const surreal = rollModifiers({ isSurreal: true });
		expect(surreal[1]).toEqual({
			kind: 'surreal',
			on: true,
			label: 'Surreal: your next roll uses two dice and keeps the lower.'
		});
		expect(surreal[0].on).toBe(false);
		// The two never stack: Lucid wins if a state somehow has both
		const both = rollModifiers({ isLucid: true, isSurreal: true });
		expect(both.map((m) => m.on)).toEqual([true, false]);
	});
});

describe('StatusHUD', () => {
	const cellIds = ['hud-stability', 'hud-kings', 'hud-roll', 'hud-cards', 'hud-aces', 'hud-tokens'];

	it('is one labelled group of six cells, in order', () => {
		const { getByTestId, getByRole } = render(StatusHUD);
		const hud = getByTestId('hud');
		expect(hud.contains(getByRole('group', { name: 'Game status' }))).toBe(true);
		const cells = hud.querySelectorAll('.dcg-hud-cell');
		expect([...cells].map((c) => c.dataset.testid)).toEqual(cellIds);
	});

	it('shows the key numbers', () => {
		gameState.tower = 12;
		gameState.kingsRevealed = 1;
		gameState.acesRevealed = 2;
		gameState.aceOfHeartsRevealed = true;
		gameState.log = [ace('hearts'), ace('diamonds')];
		gameState.tokens = 9;
		gameState.diceRoll = 8;
		gameState.deck = new Array(38).fill({});
		const { getByTestId } = render(StatusHUD);
		const shown = (id) => getByTestId(id).querySelector('.dcg-hud-cell__lit').textContent.trim();
		expect(shown('hud-stability')).toBe('12');
		expect(shown('hud-kings')).toBe('1');
		expect(shown('hud-aces')).toBe('2');
		expect(lit(getByTestId('hud-aces'))).toEqual(['hearts', 'diamonds']);
		expect(shown('hud-tokens')).toBe('9');
		expect(shown('hud-cards')).toBe('38');
		expect(shown('hud-roll')).toBe('8');
	});

	it('tones Stability success, warning, danger and Kings danger from three', () => {
		gameState.tower = 18;
		const { getByTestId, rerender } = render(StatusHUD);
		expect(getByTestId('hud-stability').className).toContain('--success');
		gameState.tower = 9;
		return Promise.resolve()
			.then(() => {
				expect(getByTestId('hud-stability').className).toContain('--warning');
				gameState.tower = 3;
				gameState.kingsRevealed = 3;
			})
			.then(() => {
				expect(getByTestId('hud-stability').className).toContain('--danger');
				expect(getByTestId('hud-kings').className).toContain('--danger');
				expect(rerender).toBeTruthy();
			});
	});

	it('speaks each cell as its label and the words after it', () => {
		gameState.tower = 14;
		gameState.kingsRevealed = 2;
		gameState.acesRevealed = 2;
		gameState.log = [ace('spades'), ace('clubs')];
		gameState.deck = new Array(30).fill({});
		const { getByTestId } = render(StatusHUD);
		const spoken = (id) => text(getByTestId(id).querySelector('.dcg-hud-cell__spoken'));
		expect(spoken('hud-stability')).toBe('14 of 20. Warning');
		expect(spoken('hud-kings')).toBe('2 of 4');
		expect(spoken('hud-roll')).toBe('none yet');
		expect(spoken('hud-cards')).toBe('30 of 52 left');
		expect(spoken('hud-aces')).toBe('2 of 4, Salvation locked until the Ace of Hearts');
		expect(spoken('hud-tokens')).toBe('locked until the Ace of Hearts');
		expect(getByTestId('hud-tokens').querySelector('[data-testid="tokens-lock"]')).toBeTruthy();
	});
});
