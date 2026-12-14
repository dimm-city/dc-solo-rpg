// spec: tests/home-page-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import { addSecondGameCard, BUILT_IN_GAME, openHomePage } from './helpers';

const SLUG = 'ghost-in-the-machine';
const GAME_TITLE = 'Locked in the Tech District';

/**
 * Leave the built-in game in progress (round 3) and return to the home page, where its card now
 * offers Continue, New game and Delete save instead of Play.
 *
 * A real save only happens after a full round of cards, so the save is written through the
 * app's own storage module (the same code path and record format) rather than by playing
 * a round.
 */
async function leaveGameInProgress(page: Page) {
	await openHomePage(page);
	await page.evaluate(
		async ({ slug, title }) => {
			const storageModule = '/src/lib/stores/indexedDBStorage.js';
			const { saveGame } = await import(/* @vite-ignore */ storageModule);
			await saveGame({
				state: 'rollForTasks',
				config: { slug, title },
				journalEntries: [],
				round: 3,
				tower: 20,
				tokens: 10,
				playerName: 'Test Player',
				deck: [],
				discard: []
			});
		},
		{ slug: SLUG, title: GAME_TITLE }
	);

	await page.goto('/');
	await expect(page.getByTestId('home-page')).toBeVisible();
}

const card = (page: Page) => page.getByTestId(`game-card-${SLUG}`);

/** Find a confirmation by its title and wait for its entrance, so a click lands where it rests */
async function confirmation(page: Page, title: string) {
	const modal = page.getByRole('dialog', { name: title });
	await expect(modal).toBeVisible();
	await page.waitForFunction(() =>
		document.getAnimations().every((animation) => {
			const target = (animation.effect as KeyframeEffect | null)?.target;
			const endless = animation.effect?.getComputedTiming().endTime === Infinity;
			return (
				!(target instanceof Element && target.closest('dialog')) ||
				endless ||
				animation.playState !== 'running'
			);
		})
	);
	return modal;
}

/** Open the "Delete save" confirmation for the in-progress game */
async function openDeleteConfirmation(page: Page) {
	await leaveGameInProgress(page);
	await card(page).getByRole('button', { name: 'Delete save' }).click();
	return confirmation(page, 'Delete save');
}

test.describe('Game start, saves and confirmations', () => {
	test('should start a game straight from Play, with no confirmation', async ({ page }) => {
		await openHomePage(page);

		await card(page).getByRole('button', { name: 'Play' }).click();

		await expect(page).toHaveURL(`/game/${SLUG}`);
		await expect(page.getByTestId('screen-showIntro')).toBeVisible();
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(page).toHaveTitle(`${GAME_TITLE} · Dream Console`);
	});

	test('should offer Continue with the round and time, New game and Delete save', async ({
		page
	}) => {
		await leaveGameInProgress(page);

		const cont = card(page).getByRole('button', { name: /^Continue/ });
		await expect(cont).toBeVisible();
		await expect(cont).toContainText('Continue');
		await expect(cont).toContainText('Round 3');
		await expect(cont).toContainText('just now');
		await expect(card(page).getByRole('button', { name: 'New game' })).toBeVisible();
		await expect(card(page).getByRole('button', { name: 'Delete save' })).toBeVisible();
		await expect(card(page).getByRole('button', { name: 'Play' })).toHaveCount(0);
	});

	test('should continue the saved game', async ({ page }) => {
		await leaveGameInProgress(page);

		await card(page)
			.getByRole('button', { name: /^Continue/ })
			.click();
		await expect(page).toHaveURL(`/game/${SLUG}`);
		await expect(page.getByTestId('game-page')).toBeVisible();
	});

	test('should confirm before New game replaces the save, and keep it on cancel', async ({
		page
	}) => {
		await leaveGameInProgress(page);

		await card(page).getByRole('button', { name: 'New game' }).click();
		const modal = await confirmation(page, 'New game');
		await expect(modal.locator('.dcg-confirm__message')).toHaveText(
			"Start Locked in the Tech District from the beginning? Your Round 3 save will be replaced. This can't be undone."
		);

		await modal.getByRole('button', { name: 'Keep my save' }).click();
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(card(page).getByRole('button', { name: /^Continue/ })).toBeVisible();
	});

	test('should start fresh once New game is confirmed', async ({ page }) => {
		await leaveGameInProgress(page);

		await card(page).getByRole('button', { name: 'New game' }).click();
		const modal = await confirmation(page, 'New game');
		await modal.getByRole('button', { name: 'Start new game' }).click();

		await expect(page).toHaveURL(`/game/${SLUG}`);
		await expect(page.getByTestId('screen-showIntro')).toBeVisible();

		// The old save is gone
		const hasSave = await page.evaluate(async (slug) => {
			const storageModule = '/src/lib/stores/indexedDBStorage.js';
			const { getSaveMetadata } = await import(/* @vite-ignore */ storageModule);
			const meta = await getSaveMetadata(slug);
			return meta?.round === 3;
		}, SLUG);
		expect(hasSave).toBe(false);
	});

	test('should name what is lost in the delete confirmation', async ({ page }) => {
		const modal = await openDeleteConfirmation(page);

		// Proper dialog semantics: a modal dialog named by its title, holding focus
		expect(await modal.evaluate((el) => el.matches('dialog:modal'))).toBe(true);
		await expect(modal.getByRole('heading', { name: 'Delete save' })).toBeVisible();
		await expect(modal).toBeFocused();

		await expect(modal.locator('.dcg-confirm__message')).toHaveText(
			"Delete your Locked in the Tech District save (Round 3)? This can't be undone."
		);
		// exact: the close button is named "Close Delete save"
		await expect(modal.getByRole('button', { name: 'Delete save', exact: true })).toBeVisible();
		await expect(modal.getByRole('button', { name: 'Keep save' })).toBeVisible();
	});

	test('should have a 44px close target', async ({ page }) => {
		const modal = await openDeleteConfirmation(page);

		const close = await modal.getByRole('button', { name: /^Close/ }).boundingBox();
		expect(close?.width).toBeGreaterThanOrEqual(44);
		expect(close?.height).toBeGreaterThanOrEqual(44);
	});

	test('should style Delete save in the danger fill, never the yellow primary', async ({
		page
	}) => {
		const modal = await openDeleteConfirmation(page);

		// The library's ConfirmDialog: the confirming answer takes the danger fill tokens (the
		// pointer is moved off it first: under the pointer a Button changes its fill)
		await page.mouse.move(0, 0);
		await page.waitForTimeout(400);
		const fills = await modal
			.getByRole('button', { name: 'Delete save', exact: true })
			.evaluate((el) => {
				const face = el.querySelector('.dc-button__face')!;
				const probe = document.createElement('span');
				probe.style.backgroundColor = 'var(--dcg-button-danger-fill, var(--dc-danger))';
				el.append(probe);
				const danger = getComputedStyle(probe).backgroundColor;
				probe.remove();
				return { face: getComputedStyle(face).backgroundColor, danger };
			});
		expect(fills.face).toBe(fills.danger);
		expect(fills.face).not.toBe('rgb(255, 215, 0)');
	});

	test('should keep the save when choosing Keep save', async ({ page }) => {
		const modal = await openDeleteConfirmation(page);

		await modal.getByRole('button', { name: 'Keep save' }).click();

		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(card(page).getByRole('button', { name: /^Continue/ })).toBeVisible();
	});

	test('should close modal when clicking backdrop', async ({ page }) => {
		await openDeleteConfirmation(page);

		// Click the scrim (the dialog's ::backdrop, at the viewport's corner), not the panel
		await page.mouse.click(5, 5);

		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(card(page).getByRole('button', { name: /^Continue/ })).toBeVisible();
	});

	test('should close modal when pressing Escape key', async ({ page }) => {
		await openDeleteConfirmation(page);

		await page.keyboard.press('Escape');

		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(card(page).getByRole('button', { name: /^Continue/ })).toBeVisible();
	});

	test('should sit on top of everything', async ({ page }) => {
		const modal = await openDeleteConfirmation(page);

		// The topmost element at the dialog's centre belongs to the dialog
		const box = await modal.boundingBox();
		const onTop = await page.evaluate(
			({ x, y }) => !!document.elementFromPoint(x, y)?.closest('dialog[open]'),
			{ x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
		);
		expect(onTop).toBe(true);
	});

	test('should cover the page with its scrim', async ({ page }) => {
		await openDeleteConfirmation(page);

		// A corner of the viewport hits the scrim, not the page beneath
		const hit = await page.evaluate(
			() => !!document.elementFromPoint(5, 5)?.closest('dialog[open]')
		);
		expect(hit).toBe(true);
	});

	test('should delete the save, say so in a toast over the page, and offer Play again', async ({
		page
	}) => {
		const modal = await openDeleteConfirmation(page);

		await modal.getByRole('button', { name: 'Delete save', exact: true }).click();

		await expect(page.getByRole('dialog')).toHaveCount(0);
		const toast = page.locator('.dcg-toast');
		await expect(toast).toHaveText('Save deleted');
		await expect(page.getByRole('status')).toContainText('Save deleted');

		// An overlay, fixed over the page, not a banner in the page's flow
		expect(await toast.evaluate((el) => getComputedStyle(el.parentElement!).position)).toBe(
			'fixed'
		);
		await expect(page.getByTestId('home-page').locator('.dcg-toast')).toHaveCount(0);

		await expect(card(page).getByRole('button', { name: 'Play' })).toBeVisible();
		await expect(card(page).getByRole('button', { name: /^Continue/ })).toHaveCount(0);

		// ...and it goes away by itself
		await expect(toast).toHaveCount(0, { timeout: 5000 });
	});

	test('should put the newest save first when home loads, and keep the cards in place while there', async ({
		page
	}) => {
		// No entrance animation, so a card's place can be measured at once
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await openHomePage(page);
		await addSecondGameCard(page);
		const slugs = await page
			.locator('[data-testid^="game-card-"]')
			.evaluateAll((cards) => cards.map((c) => c.getAttribute('data-testid')!.slice(10)));
		const other = slugs.find((slug) => slug !== SLUG)!;

		/** Save a game in progress through the app's own storage module, then reload home */
		const saveThenReload = async (slug: string) => {
			await page.evaluate(async (slug) => {
				const storageModule = '/src/lib/stores/indexedDBStorage.js';
				const { saveGame } = await import(/* @vite-ignore */ storageModule);
				await new Promise((resolve) => setTimeout(resolve, 20));
				await saveGame({
					state: 'rollForTasks',
					config: { slug, title: slug },
					journalEntries: [],
					round: 3,
					tower: 20,
					tokens: 10,
					playerName: 'Test Player',
					deck: [],
					discard: []
				});
			}, slug);
			await page.goto('/');
			await expect(page.locator('[data-testid^="game-card-"]').first()).toBeVisible();
		};
		const order = () =>
			page
				.locator('[data-testid^="game-card-"]')
				.evaluateAll((cards) => cards.map((c) => c.getAttribute('data-testid')!.slice(10)));

		// A, then B, then A again: the game saved last comes first each time home loads
		await saveThenReload(SLUG);
		expect((await order())[0]).toBe(SLUG);
		await saveThenReload(other);
		expect((await order())[0]).toBe(other);
		await saveThenReload(SLUG);
		expect(await order()).toEqual([SLUG, other]);

		/** The page scrolls inside main, not the window */
		const scrollTop = () => page.evaluate(() => document.querySelector('main')?.scrollTop ?? 0);
		const firstTop = async () => (await card(page).boundingBox())!.y;
		/** The most the page can scroll: deleting a save shortens its card, which may clamp the scroll */
		const maxScroll = () =>
			page.evaluate(() => {
				const main = document.querySelector('main')!;
				return main.scrollHeight - main.clientHeight;
			});
		/** Bring the first card's Delete save into view (as a click would) before measuring */
		const showDeleteSave = () =>
			card(page).getByRole('button', { name: 'Delete save' }).scrollIntoViewIfNeeded();
		const deleteFirstSave = async () => {
			await card(page).getByRole('button', { name: 'Delete save' }).click();
			const modal = await confirmation(page, 'Delete save');
			await modal.getByRole('button', { name: 'Delete save', exact: true }).click();
			await expect(card(page).getByRole('button', { name: 'Play' })).toBeVisible();
		};

		// Delete save on the first card: it stays first, focus stays on it, the page does not jump
		await showDeleteSave();
		let scroll = await scrollTop();
		let top = await firstTop();
		await deleteFirstSave();
		expect(await order()).toEqual([SLUG, other]);
		await expect(card(page).getByRole('button', { name: 'Play' })).toBeFocused();
		expect(await scrollTop()).toBe(Math.min(scroll, await maxScroll()));
		if ((await scrollTop()) === scroll) expect(await firstTop()).toBe(top);
		// The card is now shorter, so what follows is measured from here
		scroll = await scrollTop();
		top = await firstTop();

		// ...then an upload in the same visit reloads the list: the cards keep their places
		await page.locator('input[type="file"]').setInputFiles({
			name: 'third-game.game.md',
			mimeType: 'text/markdown',
			buffer: Buffer.from(
				BUILT_IN_GAME.replace('title: Locked in the Tech District', 'title: Third Game')
			)
		});
		await expect(page.locator('[data-testid^="game-card-"]')).toHaveCount(3);
		const third = (await order()).find((slug) => slug !== SLUG && slug !== other)!;
		expect((await order()).slice(0, 2)).toEqual([SLUG, other]);
		expect(await scrollTop()).toBe(scroll);
		expect(await firstTop()).toBe(top);

		// Delete save on the first card, then Remove game in the same visit: the same
		await saveThenReload(other);
		await saveThenReload(SLUG);
		await expect(page.locator('[data-testid^="game-card-"]')).toHaveCount(3);
		expect((await order())[0]).toBe(SLUG);
		await deleteFirstSave();
		// The × sits beside the last card, in its wrapper; clicking it scrolls that card into view
		await page
			.getByTestId(`game-card-${third}`)
			.getByRole('button', { name: 'Remove custom game' })
			.click();
		const remove = await confirmation(page, 'Remove game');
		// The first card's place in the list (the page may get shorter at its end, so it is read
		// against the scroller, not the screen)
		const placeInList = async () => (await firstTop()) + (await scrollTop());
		const place = await placeInList();
		await remove.getByRole('button', { name: 'Remove game', exact: true }).click();
		await expect(page.locator('[data-testid^="game-card-"]')).toHaveCount(2);
		expect(await order()).toEqual([SLUG, other]);
		expect(await placeInList()).toBe(place);
	});
});
