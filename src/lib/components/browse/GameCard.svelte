<!--
 * GameCard - One finished run in the Story Library (a Card in the library's grid)
 *
 * Title, how it ended in the Guide's verbs ("Escaped", "Taken by the fourth King", "Fell when
 * Stability reached 0"), rounds and date. Read story opens the story; Delete lives in an
 * overflow menu, away from the Read story button, and asks for confirmation (the parent owns the
 * confirmation dialog).
 *
 * @component
 * @example
 * <GameCard {game} {index} onSelect={viewGame} onDelete={askToDelete} {formatDate} />
 -->

<script>
	import { fly } from 'svelte/transition';
	import { on } from 'svelte/events';
	import { Button, ButtonRow, Card } from '@dimm-city/ui';
	import { quintOut } from 'svelte/easing';
	import { ANIMATION_DURATION } from '#lib/constants/animations.js';
	import { getStoryOutcome, formatRounds } from '#lib/utils/storyOutcome.js';

	let {
		game = null,
		index = 0,
		onSelect = () => {},
		onDelete = () => {},
		formatDate = (d) => d
	} = $props();

	const uid = $props.id();
	const menuId = `story-card-menu-${uid}`;

	let outcome = $derived(getStoryOutcome(game));
	let title = $derived(game.gameTitle || 'Untitled game');

	let menuOpen = $state(false);
	let menuButton = $state();
	let menuElement = $state();

	const reducedMotion = () =>
		typeof window !== 'undefined' &&
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

	function openMenu(focusFirst = false) {
		menuOpen = true;
		if (focusFirst) {
			requestAnimationFrame(() => menuElement?.querySelector('[role="menuitem"]')?.focus());
		}
	}

	function closeMenu({ returnFocus = false } = {}) {
		menuOpen = false;
		if (returnFocus) menuButton?.focus();
	}

	function toggleMenu(event) {
		// A keyboard press (detail 0) moves focus into the menu, as menu buttons do
		if (menuOpen) closeMenu();
		else openMenu(event.detail === 0);
	}

	function handleMenuKeydown(event) {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			closeMenu({ returnFocus: true });
		} else if (event.key === 'Tab') {
			closeMenu();
		}
	}

	function handleWindowPointer(event) {
		if (!menuOpen) return;
		if (menuElement?.contains(event.target) || menuButton?.contains(event.target)) return;
		closeMenu();
	}

	function chooseDelete() {
		closeMenu();
		onDelete(game);
	}
</script>

<svelte:window onpointerdown={handleWindowPointer} />

<div
	class="story-card"
	class:won={outcome.won}
	data-outcome={outcome.kind}
	data-testid="story-card"
	in:fly={{
		y: 20,
		duration: reducedMotion() ? 0 : ANIMATION_DURATION.SLOW,
		delay: reducedMotion() ? 0 : index * 50,
		easing: quintOut
	}}
>
	<Card {title}>
		<div class="card-outcome">
			{#if outcome.kind === 'escaped'}
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M14 4h5v16h-5" />
					<path d="M3 12h11" />
					<path d="M10 8l4 4-4 4" />
				</svg>
			{:else if outcome.kind === 'kings'}
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M4 18h16" />
					<path d="M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z" />
				</svg>
			{:else}
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M2 12h5l2-5 3 10 2-5h8" />
				</svg>
			{/if}
			{outcome.label}
		</div>
		<div class="card-meta">
			{formatRounds(game.roundsSurvived)} · {formatDate(game.lastPlayed || game.savedAt)}
		</div>

		{#snippet actions()}
			<div class="card-actions">
				<ButtonRow>
					<Button
						variant="secondary"
						{@attach (button) => on(button, 'click', () => onSelect(game))}
						>Read story<span class="unseen">: {title}</span></Button
					>
				</ButtonRow>

				<div class="card-menu">
					<button
						bind:this={menuButton}
						data-dc-focus
						type="button"
						class="menu-button"
						aria-label="More options for {title}"
						aria-haspopup="menu"
						aria-expanded={menuOpen}
						aria-controls={menuOpen ? menuId : undefined}
						onclick={toggleMenu}
						onkeydown={handleMenuKeydown}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<circle cx="5" cy="12" r="1.6" />
							<circle cx="12" cy="12" r="1.6" />
							<circle cx="19" cy="12" r="1.6" />
						</svg>
					</button>

					{#if menuOpen}
						<div
							bind:this={menuElement}
							id={menuId}
							class="menu"
							role="menu"
							tabindex="-1"
							aria-label="Options for {title}"
							onkeydown={handleMenuKeydown}
						>
							<button
								data-dc-focus
								type="button"
								class="menu-item danger"
								role="menuitem"
								onclick={chooseDelete}
							>
								Delete story…
							</button>
						</div>
					{/if}
				</div>
			</div>
		{/snippet}
	</Card>
</div>

<style>
	/* The card fills the wrapper (a one-track grid stretches its row), so the cards of a row are
	   level */
	.story-card {
		display: grid;
		min-width: 0;
		margin: 0;
	}

	.card-outcome {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-sm);
		font: var(--dc-type-body);
		font-weight: 600;
		color: var(--dc-danger);
	}

	.story-card.won .card-outcome {
		color: var(--dc-accent);
	}

	.card-outcome svg {
		flex-shrink: 0;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.card-meta {
		font: var(--dc-type-small);
		color: var(--dc-text-body);
		font-variant-numeric: tabular-nums;
	}

	/* The story's title: a word never breaks inside, and a long one is sized to fit the card at
	   any text size (the library's card title breaks a word that is wider than the card) */
	:global([data-dc='card'][data-dc='card'] .title) {
		overflow-wrap: normal;
		font-size: min(var(--dc-size-5), 7.5vw);
	}

	/* Read story, and the overflow menu at the row's end */
	.card-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--dc-space-md);
	}

	.card-actions > :global([data-dc='button-row']) {
		margin-block-start: 0;
		/* Wide enough for the longest word at any text size, so the label wraps at spaces */
		min-width: 7rem;
	}

	.card-menu {
		position: relative;
	}

	.menu-button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--dc-target-min);
		height: var(--dc-target-min);
		min-height: var(--dc-target-min);
		padding: 0;
		background: transparent;
		border: 1px solid transparent;
		border-radius: 4px;
		color: var(--dc-text-body);
		cursor: pointer;
	}

	.menu-button svg {
		flex-shrink: 0;
		width: 22px;
		height: 22px;
		fill: currentColor;
	}

	.menu-button:hover,
	.menu-button[aria-expanded='true'] {
		border-color: color-mix(in srgb, var(--dc-text-strong) 35%, transparent);
		background: color-mix(in srgb, var(--dc-surface-page) 35%, transparent);
	}

	/* Opens upward inside the card: the card clips anything outside it */
	.menu {
		position: absolute;
		bottom: calc(100% + var(--dc-space-xs));
		right: 0;
		z-index: 2;
		min-width: 180px;
		padding: var(--dc-space-xs);
		background: var(--dcg-dialog-surface);
		border: 1px solid color-mix(in srgb, var(--dc-text-strong) 25%, transparent);
		border-radius: 4px;
		box-shadow: var(--dcg-dialog-shadow);
	}

	.menu-item {
		display: block;
		width: 100%;
		min-height: var(--dc-target-min);
		padding: var(--dc-space-sm) 12px;
		background: none;
		border: 0;
		border-radius: 2px;
		color: var(--dc-text-strong);
		font: var(--dc-type-body);
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}

	.menu-item.danger {
		color: var(--dc-danger);
	}

	.menu-item:hover {
		background: color-mix(in srgb, var(--dc-danger) 16%, transparent);
	}

	/* Read to a screen reader, not shown: the name tells which story the button opens */
	.unseen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}
</style>
