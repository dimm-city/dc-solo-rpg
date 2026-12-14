<script>
	/**
	 * HomeGameCard - one game on the home screen: generated key art, title, the game's own
	 * subtitle, a time estimate (with the repository for a game from a GitHub source), and
	 * labelled actions pinned to the bottom of the card.
	 *
	 * Without a save: Play. With a save: Continue, a two-line button by design ("Continue" over
	 * "Round 3 · 5 min ago"), New game (the page confirms the overwrite) and a small Delete save
	 * link. Every primary button is the same height, so a row of cards lines up.
	 */
	import { on } from 'svelte/events';
	import { Button } from '@dimm-city/ui';
	import GameKeyArt from './GameKeyArt.svelte';
	import {
		gameSlug,
		gameSubtitle,
		saveSummaryParts,
		SESSION_ESTIMATE
	} from '../../utils/homeGames.js';

	let {
		game,
		index = 0,
		/** getSaveMetadata() for this game, or null */
		save = null,
		/** This card holds the most recent save: its Continue is the screen's one yellow button */
		latest = false,
		onplay,
		oncontinue,
		onnewgame,
		ondeletesave,
		onremove
	} = $props();

	const AUG_PATTERNS = [
		'tl-clip tr-clip-x br-clip-x border',
		'tl-clip-y tr-clip br-clip-x border',
		'tl-clip-y tr-clip-x br-clip border',
		'tl-clip tr-clip-y br-clip-x bl-clip border',
		'tl-clip-x tr-clip br-clip-y bl-clip border'
	];

	const uid = $props.id();
	const titleId = `game-title-${uid}`;
	const slug = $derived(gameSlug(game));
	const subtitle = $derived(gameSubtitle(game));
	const saveParts = $derived(saveSummaryParts(save));
</script>

<article class="game-card-wrapper">
	<div
		class="game-card game-card-{(index % 5) + 1}"
		class:has-custom={game.isCustom}
		data-augmented-ui={AUG_PATTERNS[index % 5]}
		data-testid="game-card-{slug}"
	>
		<div class="key-art">
			<GameKeyArt seed={slug} />
		</div>

		<div class="card-body">
			<h3 class="game-card-title" id={titleId}>{game.title}</h3>
			<!-- Always rendered: each part of the card is a row shared with the cards beside it -->
			<p class="game-subtitle">{subtitle}</p>
			<p class="game-meta">
				<span>{SESSION_ESTIMATE}</span>
				{#if game.source}
					<span class="custom-badge source-badge" title="Loaded from GitHub">
						{game.source.owner}/{game.source.repo}
					</span>
				{:else if game.isCustom}
					<span class="custom-badge">Custom</span>
				{/if}
			</p>

			<div class="card-actions">
				{#if save}
					<!-- The card's main action, 60px like Play: yellow on the most recent save (the
					     screen's one primary), magenta on the others. Where the save stands is its
					     second line, and the Button's mark follows it -->
					<Button
						variant={latest ? 'primary' : 'secondary'}
						--dc-button-height="60px"
						data-testid="resume-btn"
						aria-label={['Continue', ...saveParts].join(', ')}
						aria-describedby={titleId}
						{@attach (button) => on(button, 'click', () => oncontinue(game))}
						>Continue{#if saveParts.length}<br /><span class="btn-detail"
								>{#each saveParts as part, i (part)}<span class="btn-detail-part"
										>{part}{i < saveParts.length - 1 ? '\u00a0·' : ''}</span
									>{i < saveParts.length - 1 ? ' ' : ''}{/each}</span
							>{/if}</Button
					>
					<div class="secondary-actions">
						<!-- The alternative beside Continue (magenta). Its slot never shrinks below the
						     button's width (up to the row's), so with large text the button wraps its
						     label and Delete save goes to the next line -->
						<div class="new-game-slot">
							<Button
								variant="secondary"
								data-testid="new-game-btn"
								aria-describedby={titleId}
								{@attach (button) => on(button, 'click', () => onnewgame(game))}>New game</Button
							>
						</div>
						<button
							data-dc-focus
							class="text-link delete-btn"
							onclick={() => ondeletesave(game)}
							aria-describedby={titleId}
						>
							Delete save
						</button>
					</div>
				{:else}
					<!-- The repeated action of a row of cards: the shared Button's magenta variant, as
					     tall as Continue -->
					<Button
						variant="secondary"
						--dc-button-height="60px"
						data-testid="start-btn"
						aria-describedby={titleId}
						{@attach (button) => on(button, 'click', () => onplay(game))}>Play</Button
					>
				{/if}
			</div>
		</div>
	</div>

	<!-- A game from a GitHub source goes when its repository is removed in Settings -->
	{#if game.isCustom && !game.source}
		<button
			data-dc-focus
			class="remove-custom-btn"
			onclick={() => onremove(game)}
			title="Remove custom game"
			aria-label="Remove custom game"
		>
			<svg
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<line x1="18" y1="6" x2="6" y2="18"></line>
				<line x1="6" y1="6" x2="18" y2="18"></line>
			</svg>
		</button>
	{/if}
</article>

<style>
	/*
	 * Line cards up with subgrid: each card spans five rows of the page grid (art, title,
	 * subtitle, meta, actions), so a row is as tall as its tallest card and every subtitle and
	 * button sits on the same line, whatever the title length. Without subgrid support the
	 * cards simply stack their parts.
	 */
	.game-card-wrapper {
		position: relative;
		display: grid;
		grid-row: span 5;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-width: 0;
		/* What the page's global `article` rules gave the card: it scrolls if cut off, 32px under
		   it, and a paragraph no wider than 65ch */
		overflow-y: auto;
		padding-bottom: var(--dc-space-xl);
		/* and the line height the page gave it (the card stays Solo's own until the library's
		   game card lands) */
		line-height: 1.5;
	}

	.game-card-wrapper p {
		max-width: 65ch;
	}

	.game-card {
		grid-row: 1 / -1;
		display: grid;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-width: 0;
		background: linear-gradient(160deg, rgba(10, 14, 26, 0.82), rgba(14, 12, 28, 0.74));
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border: none;
		animation: card-in 250ms ease-out both;

		--aug-border-all: 2px;
		--aug-tl: 14px;
		--aug-tr: 14px;
		--aug-br: 14px;
		--aug-bl: 14px;
	}

	@keyframes card-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* Rotating frame gradients (one per card, five variants) */
	.game-card-1 {
		--aug-border-bg: linear-gradient(135deg, var(--dc-link), var(--dc-accent-alt));
	}
	.game-card-2 {
		--aug-border-bg: linear-gradient(135deg, var(--dc-accent-alt), var(--dc-accent));
	}
	.game-card-3 {
		--aug-border-bg: linear-gradient(135deg, var(--dc-accent), var(--dc-link));
	}
	.game-card-4 {
		--aug-border-bg: linear-gradient(135deg, var(--dc-link), var(--dc-accent));
	}
	.game-card-5 {
		--aug-border-bg: linear-gradient(135deg, var(--dc-accent-alt), var(--dc-link));
	}

	/* 16:9 key-art band, full bleed under the clipped frame */
	.key-art {
		grid-row: 1;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-bottom: 1px solid rgba(255, 255, 255, 0.12);
		background: #05070d;
	}

	/* One column as wide as the card, never wider: at 200% text a long word or the source badge
	   would otherwise widen it past the frame and push Play out of the card */
	.card-body {
		grid-row: 2 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		row-gap: var(--dc-space-sm);
		padding: var(--dc-space-lg);
	}

	/* Display face at 28px */
	.game-card-title {
		margin: 0;
		font-family: var(--dc-font-title);
		font-size: 1.75rem;
		font-weight: 400;
		line-height: 1.15;
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: uppercase;
		text-wrap: balance;
		/* A word wider than the card breaks rather than being cut at the frame (320px, 200% text) */
		overflow-wrap: break-word;
		color: var(--dc-accent);
		text-shadow: none;
	}

	.game-subtitle {
		margin: 0;
		font-family: var(--dc-font-body);
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: balance;
		color: #d5dfeb;
	}

	.game-meta {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		margin: 0;
		font-family: var(--dcg-font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #9fb3c8;
	}

	.custom-badge {
		padding: 2px 8px;
		border: 1px solid var(--dc-accent-alt);
		border-radius: 3px;
		font-family: var(--dc-font-body);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		color: #f0abfc;
	}

	/* The repository's own spelling, and no break inside the name */
	.source-badge {
		min-width: 0;
		letter-spacing: 0.02em;
		text-transform: none;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Actions start at the top of their shared row, so every card's primary button (Play or
	   Continue) sits on the same line */
	.card-actions {
		align-self: start;
		padding-top: var(--dc-space-md);
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-sm);
	}

	/* Continue's second line: where the save stands, in sentence case, in the button's own
	   text colour */
	.btn-detail {
		font-size: 0.875rem;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
	}

	/* Each part of the save line stays whole ("5 min ago"); the line breaks only after a dot */
	.btn-detail-part {
		white-space: nowrap;
	}

	/* Large text (15rem is 480px at 200%, never reached at the default size): the card's buttons
	   take less side padding, so a label keeps whole words and its mark (the R2-4 pattern) */
	.card-actions {
		container-type: inline-size;
	}

	@container (width < 15rem) {
		.card-actions > :global(*) {
			/* Solo's step button's value (design.md §5.1 Mark), so "38 min ago »" fits beside the
			   card's 14px inset */
			--dc-button-padding-inline: var(--dc-space-xs);
			--dc-button-mark-gap: 0.25em;
			/* A little less tracking, so CONTINUE stays whole at 320px with 200% text */
			--dc-button-tracking: 0.06em;
		}

		/* The save line a step smaller, so its last part and the mark ("45 min ago »") share a
		   line at 320px with 200% text */
		.btn-detail {
			font-size: 0.75rem;
		}
	}

	.secondary-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-md);
	}

	.new-game-slot {
		flex: none;
		max-width: 100%;
	}

	.text-link {
		min-height: 44px;
		padding: 0 var(--dc-space-xs);
		background: none;
		border: none;
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--dc-danger);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.text-link:hover {
		color: var(--dc-danger);
	}

	/* 6px further in than the card's spacing, so its focus marks stand clear of the frame's cut
	   corner (14px chamfer, 2px border) */
	.remove-custom-btn {
		position: absolute;
		top: calc(var(--dc-space-sm) + 6px);
		right: calc(var(--dc-space-sm) + 6px);
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		background: rgba(5, 7, 13, 0.82);
		border: 1px solid color-mix(in srgb, var(--dc-danger) 70%, transparent);
		border-radius: 50%;
		color: var(--dc-danger);
		cursor: pointer;
		transition: background-color 120ms ease-out;
	}

	.remove-custom-btn:hover {
		background: color-mix(in srgb, var(--dc-danger) 20%, transparent);
	}

	/* Short desktop windows (1280x720): a wider, shorter band, so Play sits clear of the fold */
	@media (min-width: 601px) and (max-height: 820px) {
		.key-art {
			aspect-ratio: 21 / 9;
		}
	}

	@media (max-width: 600px) {
		.key-art {
			aspect-ratio: 2 / 1;
		}

		.card-body {
			padding: var(--dc-space-md) var(--dc-space-md) var(--dc-space-lg);
		}
	}

	/* Large text on a phone (15em is 480px at 200%; after the 600px rule, which it overrides):
	   a narrower inset, still wide enough for the buttons' focus marks to stand clear of the
	   frame, and a smaller title with no tracking, so a word like DISTRICT fits whole */
	@media (max-width: 15em) {
		.card-body {
			padding-inline: 14px;
		}

		.game-card-title {
			font-size: 1.125rem;
			letter-spacing: 0;
		}

		/* The Custom chip goes under the session time when both do not fit (320px), so it keeps
		   the inset instead of running to the frame */
		.game-meta {
			flex-wrap: wrap;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.game-card {
			animation: none;
		}

		.remove-custom-btn {
			transition: none;
		}
	}
</style>
