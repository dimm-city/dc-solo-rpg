// spec: tests/home-page-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openHomePage, openContentModal, openHeaderMenu } from './helpers';

test.describe('Accessibility', () => {
	test.beforeEach(async ({ page }) => {
		await openHomePage(page);
	});

	test('should have proper ARIA labels on header buttons', async ({ page }) => {
		// The phone menu button is icon-only, so it needs an explicit label and state
		const toggle = page.getByRole('button', { name: 'Menu', exact: true, includeHidden: true });
		await expect(toggle).toHaveAttribute('aria-label', 'Menu');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');

		// Every header action has a visible text label that names it
		await openHeaderMenu(page);
		const items = page.locator('.mobile-menu button:visible');
		const count = await items.count();
		expect(count).toBeGreaterThanOrEqual(3);
		for (let i = 0; i < count; i++) {
			await expect(items.nth(i)).toHaveAccessibleName(/\S/);
		}
		await expect(page.getByRole('button', { name: 'About', exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Game Guide', exact: true })).toBeVisible();
	});

	test('should have accessible names on game card buttons', async ({ page }) => {
		const playButtons = page
			.locator('[data-testid^="game-card-"]')
			.getByRole('button', { name: 'Play' });
		expect(await playButtons.count()).toBe(
			await page.locator('[data-testid^="game-card-"]').count()
		);

		// Each Play button is described by its game's title
		for (const button of await playButtons.all()) {
			await expect(button).toHaveAccessibleDescription(/\S/);
		}
	});

	test('should have proper modal ARIA attributes', async ({ page }) => {
		const dialog = await openContentModal(page, 'About');

		// A native <dialog> opened as a modal: its role and modality come from the element
		expect(await dialog.evaluate((el) => el.tagName === 'DIALOG' && el.matches(':modal'))).toBe(
			true
		);

		// aria-labelledby points at the visible title
		const labelledBy = await dialog.getAttribute('aria-labelledby');
		expect(labelledBy).toBeTruthy();
		await expect(page.locator(`[id="${labelledBy}"]`)).toHaveText('About');
	});

	test('should show the library focus target marks, not an outline, on the focused Play button', async ({
		page
	}) => {
		// Reach the first Play button by keyboard so :focus-visible applies
		const header = page.locator('.page-header');
		const toggle = header.getByRole('button', { name: 'Menu', exact: true });
		const last = (await toggle.isVisible())
			? toggle
			: header.getByRole('button', { name: 'More', exact: true });
		await last.focus();
		await page.keyboard.press('Tab');

		const playButton = page
			.locator('[data-testid^="game-card-"]')
			.first()
			.getByRole('button', { name: 'Play' });
		await expect(playButton).toBeFocused();
		await expect(playButton).toHaveAttribute('data-dc-focus');

		// Brand rule (design.md 3.4): target marks at the four corners, never an outline
		const marks = await playButton.evaluate((el) => {
			const own = window.getComputedStyle(el);
			const mark = window.getComputedStyle(el, '::after');
			return {
				outlineStyle: own.outlineStyle,
				outlineWidth: own.outlineWidth,
				display: mark.display,
				content: mark.content,
				position: mark.position,
				background: mark.backgroundColor,
				clipPath: mark.clipPath,
				// one gradient per corner: top-left, bottom-right, top-right, bottom-left
				mask: mark.maskImage || mark.webkitMaskImage,
				maskPosition: mark.maskPosition || mark.webkitMaskPosition
			};
		});
		expect(marks.outlineStyle === 'none' || marks.outlineWidth === '0px').toBe(true);
		expect(marks.display).not.toBe('none');
		expect(marks.content).toBe('""');
		expect(marks.position).toBe('absolute');
		expect(marks.background).not.toBe('rgba(0, 0, 0, 0)');
		expect(marks.clipPath).toContain('polygon');
		expect(marks.mask.match(/linear-gradient/g)?.length).toBe(4);
		expect(marks.maskPosition).toBe('0% 0%, 100% 100%, 100% 0%, 0% 100%');

		// Pixels: the focused button draws ink at its four corners (outside its box) that the
		// unfocused button does not, and nothing along the middle of its edges.
		const box = (await playButton.boundingBox())!;
		const pad = 8;
		const clip = {
			x: Math.floor(box.x) - pad,
			y: Math.floor(box.y) - pad,
			width: Math.ceil(box.width) + 2 * pad,
			height: Math.ceil(box.height) + 2 * pad
		};
		const focusedShot = await page.screenshot({ clip, animations: 'disabled' });
		await playButton.evaluate((el) => (el as HTMLElement).blur());
		const blurredShot = await page.screenshot({ clip, animations: 'disabled' });

		const diff = await page.evaluate(
			async ({ a, b }) => {
				const load = async (b64: string) => {
					const img = new Image();
					img.src = 'data:image/png;base64,' + b64;
					await img.decode();
					const c = document.createElement('canvas');
					c.width = img.width;
					c.height = img.height;
					const ctx = c.getContext('2d')!;
					ctx.drawImage(img, 0, 0);
					return ctx.getImageData(0, 0, img.width, img.height);
				};
				const A = await load(a);
				const B = await load(b);
				const changed = (x0: number, y0: number, x1: number, y1: number) => {
					let n = 0;
					for (let y = y0; y < y1; y++)
						for (let x = x0; x < x1; x++) {
							const i = (y * A.width + x) * 4;
							if (
								Math.abs(A.data[i] - B.data[i]) +
									Math.abs(A.data[i + 1] - B.data[i + 1]) +
									Math.abs(A.data[i + 2] - B.data[i + 2]) >
								60
							)
								n++;
						}
					return n;
				};
				const w = A.width;
				const h = A.height;
				const s = 28; // how far along each edge a corner mark reaches, in the pad band
				const corner = (right: boolean, bottom: boolean) => {
					const x0 = right ? w - s : 0;
					const x1 = right ? w : s;
					const y0 = bottom ? h - s : 0;
					const y1 = bottom ? h : s;
					// the pad band only (outside the button), so only the marks can differ
					const bandX = right ? [w - 8, w] : [0, 8];
					const bandY = bottom ? [h - 8, h] : [0, 8];
					return changed(x0, bandY[0], x1, bandY[1]) + changed(bandX[0], y0, bandX[1], y1);
				};
				return {
					tl: corner(false, false),
					tr: corner(true, false),
					bl: corner(false, true),
					br: corner(true, true),
					// middle of the top and bottom edges, in the pad band only
					midTop: changed(Math.floor(w / 2) - 10, 0, Math.floor(w / 2) + 10, 8),
					midBottom: changed(Math.floor(w / 2) - 10, h - 8, Math.floor(w / 2) + 10, h)
				};
			},
			{ a: focusedShot.toString('base64'), b: blurredShot.toString('base64') }
		);
		expect(diff.tl).toBeGreaterThan(0);
		expect(diff.tr).toBeGreaterThan(0);
		expect(diff.bl).toBeGreaterThan(0);
		expect(diff.br).toBeGreaterThan(0);
		expect(diff.midTop).toBe(0);
		expect(diff.midBottom).toBe(0);
	});

	test('should support keyboard navigation through all interactive elements', async ({ page }) => {
		const cardCount = await page.locator('[data-testid^="game-card-"]').count();
		const visited: string[] = [];
		const headerStops =
			page.viewportSize()!.width >= 900
				? ['Story Library', 'Settings', 'Game Guide', 'More']
				: ['Menu'];

		// Tab from the top of the page: the header actions, then each Play button
		await page.locator('body').click({ position: { x: 1, y: 1 } });
		for (let i = 0; i < headerStops.length + cardCount; i++) {
			await page.keyboard.press('Tab');
			visited.push(
				await page.evaluate(
					() =>
						document.activeElement?.getAttribute('aria-label') ||
						document.activeElement?.textContent?.trim() ||
						''
				)
			);
		}

		expect(visited.slice(0, headerStops.length)).toEqual(headerStops);
		expect(visited.slice(headerStops.length)).toEqual(Array(cardCount).fill('Play'));
	});

	test('should have proper heading hierarchy', async ({ page }) => {
		// Game titles are headings, one per card
		const headings = page.locator('h1, h2, h3, h4, h5, h6');
		expect(await headings.count()).toBeGreaterThan(0);

		const titles = page.locator('[data-testid^="game-card-"] h3');
		expect(await titles.count()).toBe(await page.locator('[data-testid^="game-card-"]').count());
	});

	test('should have alt text on logo image', async ({ page }) => {
		const logo = page.locator('.logo-dice');
		await expect(logo).toHaveAttribute('alt');

		const altText = await logo.getAttribute('alt');
		expect(altText!.length).toBeGreaterThan(0);
	});

	test('should respect reduced motion preference', async ({ page }) => {
		// Without the preference the cards fade in with an animation
		const firstCard = page.locator('[data-testid^="game-card-"] .dcg-game-card__frame').first();
		await expect
			.poll(() => firstCard.evaluate((el) => window.getComputedStyle(el).animationName))
			.not.toBe('none');

		// Emulate prefers-reduced-motion
		await page.emulateMedia({ reducedMotion: 'reduce' });

		// Reload to apply media query
		await page.reload();
		await expect(page.getByTestId('home-page')).toBeVisible();

		// In reduced motion mode, animations should be 'none'
		await expect(page.locator('[data-testid^="game-card-"]').first()).toBeVisible();
		const animationName = await page
			.locator('[data-testid^="game-card-"] .dcg-game-card__frame')
			.first()
			.evaluate((el) => window.getComputedStyle(el).animationName);
		expect(animationName).toBe('none');
	});

	test('should have semantic HTML structure', async ({ page }) => {
		// Main content is a section
		expect(await page.locator('section').count()).toBeGreaterThan(0);

		// Verify buttons are actual button elements
		expect(await page.locator('button').count()).toBeGreaterThan(0);

		// Nothing pretends to be a button: clickable controls are real <button> elements
		expect(await page.locator('[role="button"]:not(button)').count()).toBe(0);
	});
});
