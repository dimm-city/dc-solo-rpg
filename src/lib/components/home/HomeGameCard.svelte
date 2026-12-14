<script>
	/**
	 * HomeGameCard - one game on the home screen, drawn by the library's GameCard (the poster):
	 * generated key art, title, the game's own subtitle, a time estimate (with the repository for
	 * a game from a GitHub source), and labelled actions pinned to the bottom of the card.
	 *
	 * Without a save: Play. With a save: Continue, a two-line button by design ("Continue" over
	 * "Round 3 · 5 min ago"), New game (the page confirms the overwrite) and a small Delete save
	 * link. Every primary button is the same height, so a row of cards lines up.
	 */
	import { on } from 'svelte/events';
	import { Button } from '@dimm-city/ui';
	import { GameCard } from '@dimm-city/ui/game';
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

	const slug = $derived(gameSlug(game));
	const saveParts = $derived(saveSummaryParts(save));
</script>

<GameCard
	title={game.title}
	{index}
	description={gameSubtitle(game)}
	meta={SESSION_ESTIMATE}
	badge={game.source
		? `${game.source.owner}/${game.source.repo}`
		: game.isCustom
			? 'Custom'
			: undefined}
	badgeVerbatim={!!game.source}
	badgeTitle={game.source ? 'Loaded from GitHub' : undefined}
	removeLabel="Remove custom game"
	onremove={game.isCustom && !game.source ? () => onremove(game) : undefined}
	data-testid="game-card-{slug}"
>
	{#snippet art()}<GameKeyArt seed={slug} />{/snippet}
	{#snippet actions(titleId)}
		{#if save}
			<!-- The card's main action, 60px like Play: yellow on the most recent save (the screen's
			     one primary), magenta on the others. Where the save stands is its second line, and the
			     Button's mark follows it -->
			<Button
				variant={latest ? 'primary' : 'secondary'}
				--dc-button-height="60px"
				data-testid="resume-btn"
				aria-label={['Continue', ...saveParts].join(', ')}
				aria-describedby={titleId}
				{@attach (button) => on(button, 'click', () => oncontinue(game))}
				>Continue{#if saveParts.length}<br /><span class="btn-detail"
						>{#each saveParts as part, i (part)}<span class="btn-detail-part"
								>{part}{i < saveParts.length - 1 ? ' ·' : ''}</span
							>{i < saveParts.length - 1 ? ' ' : ''}{/each}</span
					>{/if}</Button
			>
		{:else}
			<Button
				variant="secondary"
				--dc-button-height="60px"
				data-testid="start-btn"
				aria-describedby={titleId}
				{@attach (button) => on(button, 'click', () => onplay(game))}>Play</Button
			>
		{/if}
	{/snippet}
	{#snippet secondary(titleId)}
		{#if save}
			<Button
				variant="secondary"
				data-testid="new-game-btn"
				aria-describedby={titleId}
				{@attach (button) => on(button, 'click', () => onnewgame(game))}>New game</Button
			>
			<button
				type="button"
				data-dc-focus
				class="dcg-game-card__link delete-btn"
				onclick={() => ondeletesave(game)}
				aria-describedby={titleId}
			>
				Delete save
			</button>
		{/if}
	{/snippet}
</GameCard>

<style>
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

	/* In the card's narrow actions (large text on a phone) the line is a step smaller, so its last
	   part and the button's mark share a line */
	@container (width < 15rem) {
		.btn-detail {
			font-size: 0.75rem;
		}
	}
</style>
