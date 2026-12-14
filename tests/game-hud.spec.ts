import { test, expect, type Page } from '@playwright/test';
import { INSTRUCTIONS_SEEN_KEY } from './helpers';

/**
 * The in-game HUD, the library's Hud and HudCell (Stability, Kings, Roll, Cards, Aces, Tokens):
 * its six cells, their numbers, tones and marks, the landscape and portrait layouts and the
 * step button's keyboard focus (AC-03).
 */

/** Open a game and get past the intro to the opening roll, where the HUD and table show */
async function openTable(page: Page) {
	await page.goto('/');
	await page.evaluate((key) => {
		sessionStorage.setItem('splashShown', 'true');
		localStorage.setItem(key, 'true');
	}, INSTRUCTIONS_SEEN_KEY);
	await page.goto('/game/ghost-in-the-machine');
	await page.getByTestId('story-continue-button').click();
	await expect(page.getByTestId('screen-initialDamageRoll')).toBeVisible();
	await expect(page.getByTestId('hud')).toBeVisible();
}

/** Change the live game state (dev server only) */
async function setState(page: Page, src: string) {
	// The store's dev-server URL, passed in so TypeScript does not try to resolve it
	const store = '/src/lib/stores/gameStore.svelte.js';
	await page.evaluate(
		async ({ src, store }) => {
			const { gameState } = await import(store);
			new Function('g', src)(gameState);
		},
		{ src, store }
	);
}

const CELLS = ['hud-stability', 'hud-kings', 'hud-roll', 'hud-cards', 'hud-aces', 'hud-tokens'];

/** The four Aces, so the HUD shows 4/4 */
const FOUR_ACES = "['hearts','spades','diamonds','clubs'].map((suit) => ({ card: 'A', suit }))";

/** What a cell shows: its lit digits, and the words a screen reader hears */
const lit = (page: Page, id: string) => page.getByTestId(id).locator('.dcg-hud-cell__lit');
const spoken = (page: Page, id: string) => page.getByTestId(id).locator('.dcg-hud-cell__spoken');

test.describe('Game HUD', () => {
	test('feedback: damage, a King, an Ace and the unlock each mark their cell for one beat, then clear', async ({
		page
	}) => {
		await openTable(page);
		await setState(page, 'g.tower = g.tower - 3');
		await expect(page.getByTestId('hud-stability')).toHaveAttribute('data-hud-fx', 'hit');
		await setState(page, 'g.kingsRevealed = 1');
		await expect(page.getByTestId('hud-kings').locator('.skull.igniting')).toHaveCount(1);
		await setState(page, 'g.acesRevealed = 1; g.log = [{ card: "A", suit: "spades" }]');
		await expect(page.getByTestId('hud-aces')).toHaveAttribute('data-hud-fx', 'gained');
		await expect(page.getByTestId('hud-aces').locator('.pip.igniting')).toHaveCount(1);
		await setState(page, 'g.aceOfHeartsRevealed = true');
		await expect(page.getByTestId('hud-tokens')).toHaveAttribute('data-hud-fx', 'unlock');
		// Each clears itself (the unlock last, at beat + enter)
		await expect(page.locator('[data-hud-fx], .skull.igniting, .pip.igniting')).toHaveCount(0, {
			timeout: 3000
		});
	});

	test('is the library HUD: one labelled group of six cells in order, inside the page', async ({
		page
	}) => {
		await openTable(page);
		const hud = page.getByTestId('hud');
		await expect(hud.getByRole('group', { name: 'Game status' })).toBeVisible();
		await expect(hud.locator('.dcg-hud-cell')).toHaveCount(6);
		const ids = await hud
			.locator('.dcg-hud-cell')
			.evaluateAll((cells) => cells.map((c) => (c as HTMLElement).dataset.testid));
		expect(ids).toEqual(CELLS);
		const box = await hud.locator('.dcg-hud').boundingBox();
		const viewport = page.viewportSize()!;
		expect(box!.width).toBeLessThanOrEqual(960);
		expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
		// The cells wrap where the row is narrow: none leaves the row
		const outside = await hud.evaluate((el) => {
			const row = el.getBoundingClientRect();
			return [...el.querySelectorAll('.dcg-hud-cell')].filter((c) => {
				const r = c.getBoundingClientRect();
				return r.left < row.left - 1 || r.right > row.right + 1;
			}).length;
		});
		expect(outside).toBe(0);
		// The step button is on screen under it
		const button = await page.getByTestId('initial-damage-button').boundingBox();
		expect(button!.y + button!.height).toBeLessThanOrEqual(viewport.height);
		expect(button!.y).toBeGreaterThan(box!.y + box!.height);
	});

	test('shows Aces by suit with what Salvation needs, and tokens locked until the Ace of Hearts', async ({
		page
	}) => {
		await openTable(page);
		const aces = page.getByTestId('hud-aces');
		const tokens = page.getByTestId('hud-tokens');
		await expect(lit(page, 'hud-aces')).toHaveText('0');
		await expect(aces.locator('.pip')).toHaveCount(4);
		await expect(aces.locator('.pip.lit')).toHaveCount(0);
		// Locked: the same n/N as later, with the lock where the bar will be
		await expect(lit(page, 'hud-tokens')).toHaveText('10');
		await expect(tokens.getByTestId('tokens-lock')).toBeVisible();
		await expect(spoken(page, 'hud-tokens')).toHaveText('locked until the Ace of Hearts');

		await setState(
			page,
			"g.log = [{ card: 'A', suit: 'hearts' }, { card: 'A', suit: 'clubs' }]; g.acesRevealed = 2; g.aceOfHeartsRevealed = true; g.tokens = 9;"
		);
		await expect(aces).toHaveAttribute('title', 'Salvation needs 14+');
		await expect(spoken(page, 'hud-aces')).toHaveText('2 of 4, Salvation needs 14 or more');
		await expect(aces.locator('.pip.lit')).toHaveCount(2);
		await expect(aces.locator('.pip.lit.hearts')).toHaveCount(1);
		await expect(lit(page, 'hud-tokens')).toHaveText('9');
		await expect(tokens.getByTestId('tokens-lock')).toHaveCount(0);
		await expect(tokens.locator('.dcg-hud-cell__fill')).toHaveAttribute('style', /scaleX\(0\.9\)/);

		// All four Aces: each Salvation a Stability check on Normal and Hard, the final check on Easy
		await setState(
			page,
			`g.acesRevealed = 4; g.log = ${FOUR_ACES}; g.config.options.difficulty = 1;`
		);
		await expect(lit(page, 'hud-aces')).toHaveText('4');
		await expect(aces).toHaveAttribute(
			'title',
			'All four Aces: each Salvation is a Stability check; hold on and a Token comes off'
		);
		await setState(page, 'g.config.options.difficulty = 0;');
		await expect(aces).toHaveAttribute(
			'title',
			'All four Aces: survive the final Stability check and you escape'
		);
	});

	test('shows the cards left over a meter and the roll on the LED face', async ({ page }) => {
		await openTable(page);
		const cards = page.getByTestId('hud-cards');
		await expect(cards.locator('.dcg-hud-cell__fill')).toHaveAttribute('style', /scaleX\(1\)/);
		await setState(page, 'g.deck = g.deck.slice(0, 26);');
		await expect(lit(page, 'hud-cards')).toHaveText('26');
		await expect(cards.locator('.dcg-hud-cell__fill')).toHaveAttribute('style', /scaleX\(0\.5\)/);
		await expect(lit(page, 'hud-roll')).toHaveText('--');
		await setState(page, 'g.diceRoll = 7;');
		await expect(lit(page, 'hud-roll')).toHaveText('7');
	});

	test('tones, Kings and the Lucid and Surreal marks follow the game state', async ({ page }) => {
		await openTable(page);
		const stability = page.getByTestId('hud-stability');
		await expect(stability).toHaveClass(/--success/);
		await setState(page, 'g.tower = 9;');
		await expect(stability).toHaveClass(/--warning/);
		await setState(page, 'g.tower = 3; g.kingsRevealed = 3; g.isLucid = true;');
		await expect(stability).toHaveClass(/--danger/);
		await expect(spoken(page, 'hud-stability')).toContainText('Danger');
		await expect(page.getByTestId('hud-kings')).toHaveClass(/--danger/);
		await expect(page.getByTestId('hud-kings').locator('.skull.lit')).toHaveCount(3);
		await expect(page.getByTestId('roll-lucid')).toHaveClass(/\bon\b/);
		await expect(page.getByTestId('roll-surreal')).not.toHaveClass(/\bon\b/);
		await expect(spoken(page, 'hud-roll')).toContainText('Lucid pending');
		await setState(page, 'g.isLucid = false; g.isSurreal = true;');
		await expect(page.getByTestId('roll-surreal')).toHaveClass(/\bon\b/);
		await expect(page.getByTestId('roll-lucid')).not.toHaveClass(/\bon\b/);
	});

	test('a landscape phone gets the short HUD and the step button beside the table', async ({
		page
	}, testInfo) => {
		test.skip(testInfo.project.name !== 'Desktop Chrome', 'sets its own viewport');
		await page.setViewportSize({ width: 844, height: 390 });
		await openTable(page);

		const table = await page.locator('.main-screen-area').boundingBox();
		const button = await page.getByTestId('initial-damage-button').boundingBox();
		// In a right-hand column, fully on screen, not under the title
		expect(button!.x).toBeGreaterThan(table!.x + table!.width / 2);
		expect(button!.y + button!.height).toBeLessThanOrEqual(390);
		const title = await page.locator('.context-title').boundingBox();
		expect(title!.x + title!.width).toBeLessThanOrEqual(button!.x);
	});

	test('on a phone in portrait the header docks under the step button, the HUD on top', async ({
		page
	}, testInfo) => {
		test.skip(testInfo.project.name !== 'Desktop Chrome', 'sets its own viewport');
		await page.setViewportSize({ width: 390, height: 844 });
		await openTable(page);

		const hud = await page.getByTestId('hud').boundingBox();
		const bar = await page.locator('.player-round-bar').boundingBox();
		const button = await page.getByTestId('initial-damage-button').boundingBox();
		const readout = await page.getByTestId('readout').boundingBox();
		// HUD first, then the readout, the step button and, last, the header bar
		expect(hud!.y).toBeLessThanOrEqual(8);
		expect(readout!.y).toBeGreaterThan(hud!.y + hud!.height);
		expect(button!.y).toBeGreaterThan(readout!.y + readout!.height);
		// At least 16px between the step button and the bar, and the bar fully on screen
		expect(bar!.y).toBeGreaterThanOrEqual(button!.y + button!.height + 16);
		expect(bar!.y + bar!.height).toBeLessThanOrEqual(844);

		// The ⋯ menu opens upward from the docked bar, fully on screen
		await page.getByRole('button', { name: 'More game options' }).click();
		const menu = await page.locator('#game-more-menu').boundingBox();
		expect(menu!.y).toBeGreaterThanOrEqual(0);
		expect(menu!.y + menu!.height).toBeLessThanOrEqual(bar!.y);
	});

	test('the step button shows a visible focus ring from the keyboard', async ({
		page
	}, testInfo) => {
		test.skip(testInfo.project.name !== 'Desktop Chrome', 'keyboard focus');
		await openTable(page);
		const button = page.getByTestId('initial-damage-button');

		let focused = false;
		for (let i = 0; i < 20 && !focused; i++) {
			await page.keyboard.press('Tab');
			focused = await button.evaluate((el) => el === document.activeElement);
		}
		expect(focused).toBe(true);

		const ring = await button.evaluate((el) => {
			const cs = getComputedStyle(el);
			return {
				focusVisible: el.matches(':focus-visible'),
				border: cs.getPropertyValue('--aug-border-bg').trim(),
				width: cs.getPropertyValue('--aug-border-all').trim(),
				glow: cs.boxShadow
			};
		});
		expect(ring.focusVisible).toBe(true);
		expect(ring.border).toBe('#ffffff');
		expect(ring.width).toBe('3px');
		expect(ring.glow).toContain('inset');
	});
});
