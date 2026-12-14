<script>
	/**
	 * HomeGameCard - one game on the home screen: generated key art, title, the game's own
	 * subtitle, a time estimate (with the repository for a game from a GitHub source), and
	 * labelled actions pinned to the bottom of the card.
	 *
	 * Without a save: Play. With a save: Continue, a two-line button by design ("Continue" over
	 * "Round 3 · 5 min ago"), New game (the page confirms the overwrite) and a small Delete save
	 * link. Continue is yellow on the most recently played save and magenta on the rest (every other button is
	 * magenta, the cards being a set of equal items); all are the same height, so a row of cards lines up.
	 */
	import { on } from 'svelte/events';
	import { Button, ButtonRow, Card } from '@dimm-city/ui';
	import GameKeyArt from './GameKeyArt.svelte';
	import {
		gameSlug,
		gameSubtitle,
		saveSummaryParts,
		SESSION_ESTIMATE
	} from '../../utils/homeGames.js';

	let {
		game,
		/** getSaveMetadata() for this game, or null */
		save = null,
		/** The most recently played save: its Continue is the screen's one primary */
		latest = false,
		onplay,
		oncontinue,
		onnewgame,
		ondeletesave,
		onremove
	} = $props();

	const uid = $props.id();
	const titleId = `game-title-${uid}`;
	const slug = $derived(gameSlug(game));
	const subtitle = $derived(gameSubtitle(game));
	const saveParts = $derived(saveSummaryParts(save));
</script>

<div class="game-card-wrapper" data-testid="game-card-{slug}">
	<!-- What each button describes: the game's name (the Card's own title carries no id) -->
	<span id={titleId} hidden>{game.title}</span>
	<Card title={game.title} tagline={subtitle}>
		{#snippet media()}
			<!-- Decorative: hidden in forced colours -->
			<div class="key-art">
				<GameKeyArt seed={slug} />
			</div>
		{/snippet}

		<div class="game-meta">
			<span>{SESSION_ESTIMATE}</span>
			{#if game.source}
				<span class="custom-badge source-badge" title="Loaded from GitHub">
					{game.source.owner}/{game.source.repo}
				</span>
			{:else if game.isCustom}
				<span class="custom-badge">Custom</span>
			{/if}
		</div>

		{#snippet actions()}
			<div class="card-actions">
				{#if save}
					<ButtonRow>
						<!-- The card's main action, 60px like Play. Where the save stands is its second
						     line, and the Button's mark follows it. Yellow on the newest save only, magenta
						     on the rest: the cards are a set of equal items -->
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
						<Button
							variant="secondary"
							--dc-button-height="60px"
							data-testid="new-game-btn"
							aria-describedby={titleId}
							{@attach (button) => on(button, 'click', () => onnewgame(game))}>New game</Button
						>
					</ButtonRow>
					<button
						data-dc-focus
						class="text-link delete-btn"
						onclick={() => ondeletesave(game)}
						aria-describedby={titleId}
					>
						Delete save
					</button>
				{:else}
					<!-- The repeated action of a row of cards: the shared Button's magenta variant, as
					     tall as Continue -->
					<ButtonRow>
						<Button
							variant="secondary"
							--dc-button-height="60px"
							data-testid="start-btn"
							aria-describedby={titleId}
							{@attach (button) => on(button, 'click', () => onplay(game))}>Play</Button
						>
					</ButtonRow>
				{/if}
			</div>
		{/snippet}
	</Card>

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
</div>

<style>
	/* The card fills the wrapper (a one-track grid stretches its row), so the cards of a row are
	   level; the title takes the heading role, fluid 20 to 28px, in place of Solo's fixed
	   subheading size */
	.game-card-wrapper {
		position: relative;
		display: grid;
		min-width: 0;
		animation: card-in 250ms ease-out both;
		--dc-type-subheading: var(--dc-type-heading);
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

	/* 16:9 key-art band across the top of the card */
	.key-art {
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-bottom: var(--dc-hairline-width) solid
			color-mix(in srgb, var(--dc-text-strong) 12%, transparent);
		background: var(--dc-surface-page);
	}

	.game-meta {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		color: var(--dc-text-muted);
	}

	.custom-badge {
		padding: 2px var(--dc-space-sm);
		border: 1px solid var(--dc-accent-alt);
		border-radius: 3px;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		color: var(--dc-text-body);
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
			   card's inset */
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

	.text-link {
		min-height: var(--dc-target-min);
		padding: 0 var(--dc-space-xs);
		background: none;
		border: none;
		font: var(--dc-type-small);
		color: var(--dc-danger);
		text-decoration: underline;
		text-underline-offset: var(--dc-link-underline-offset);
		cursor: pointer;
	}

	.text-link:hover {
		color: var(--dc-danger);
	}

	/* On the card's top right corner, over the key art */
	.remove-custom-btn {
		position: absolute;
		top: var(--dc-space-sm);
		right: var(--dc-space-sm);
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--dc-target-min);
		height: var(--dc-target-min);
		padding: 0;
		background: color-mix(in srgb, var(--dc-surface-page) 82%, transparent);
		border: 1px solid color-mix(in srgb, var(--dc-danger) 70%, transparent);
		border-radius: 50%;
		color: var(--dc-danger);
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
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
	}

	/* The art is decorative: gone in forced colours */
	@media (forced-colors: active) {
		.key-art {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.game-card-wrapper {
			animation: none;
		}

		.remove-custom-btn {
			transition: none;
		}
	}
</style>
