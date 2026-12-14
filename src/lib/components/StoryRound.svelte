<script>
	/**
	 * StoryRound - One round in story mode, led by the player's own writing (SM-01)
	 *
	 * The round's cards sit as a single line of chips ("J♣ · 4♦ · K♠"), each expandable to the
	 * card's text and roll. Below them the journal entry, in a reading face (Inter about 18px,
	 * 640px measure), or the voice note. A round with no entry shows the card prompts instead,
	 * so it still reads. The last round closes with how the run ended, then the final log the
	 * player wrote after it.
	 */

	import AudioPlayer from './AudioPlayer.svelte';
	import FinalLog from './story/FinalLog.svelte';
	import GameOverMessage from './story/GameOverMessage.svelte';
	import RoundStats from './story/RoundStats.svelte';
	import SuitText from './card/SuitText.svelte';
	import { getCardName } from './card/cardInfo.js';
	import { storyHtml } from './card/storyText.js';
	import {
		cardShort,
		cardName,
		cardTypeLabel,
		isRedSuit,
		modifierLine,
		rollLine
	} from './story/storyCards.js';

	let {
		round = null, // From useEnrichedRounds
		roundNumber = 0,
		outcome = '', // e.g. "Taken by the fourth King"; pass it on the last round only
		showStats = true
	} = $props();

	const uid = $props.id();
	const headingId = `story-round-${uid}`;
	const panelId = `story-card-panel-${uid}`;

	/** Index of the card whose text is open, or null */
	let openCard = $state(null);
	let card = $derived(openCard === null ? null : round?.cards?.[openCard]);
	let hasText = $derived(!!round?.journalEntry?.text);
	let hasAudio = $derived(!!round?.journalEntry?.audio);

	/** Pictures that failed to load, by URL: a broken image shows no frame */
	let brokenArt = $state({});

	function toggle(index) {
		openCard = openCard === index ? null : index;
	}
</script>

{#if round}
	<article class="story-round" aria-labelledby={headingId}>
		<header class="round-head">
			<h2 class="round-title" id={headingId}>
				Round {roundNumber}
			</h2>
		</header>

		{#if round.cards?.length}
			<ul class="card-chips" aria-label="Cards drawn this round">
				{#each round.cards as chip, index (index)}
					<li>
						<button
							type="button"
							class="chip"
							class:red={isRedSuit(chip)}
							class:king={chip.card === 'K'}
							class:ace={chip.card === 'A'}
							aria-expanded={openCard === index}
							aria-controls={panelId}
							onclick={() => toggle(index)}
						>
							<span aria-hidden="true"><SuitText text={cardShort(chip)} /></span>
							<span class="sr-only">{getCardName(chip)}</span>
						</button>
						{#if index < round.cards.length - 1}
							<span class="chip-sep" aria-hidden="true">·</span>
						{/if}
					</li>
				{/each}
			</ul>

			<div class="card-panel-slot" id={panelId}>
				{#if card}
					<section class="card-panel" aria-label={cardName(card)}>
						<p class="card-panel-title">
							<span class="card-panel-name">{cardName(card)}</span>
							<span class="card-panel-type">{cardTypeLabel(card.type)}</span>
						</p>
						{#if card.image?.src && !brokenArt[card.image.src]}
							<figure
								class="card-panel-art"
								data-augmented-ui="tl-clip tr-clip br-clip bl-clip border"
							>
								<img
									src={card.image.src}
									alt={card.image.alt ?? ''}
									loading="lazy"
									decoding="async"
									onerror={() => (brokenArt[card.image.src] = true)}
								/>
							</figure>
						{/if}
						{#if card.description}
							<p class="card-panel-desc">{card.description}</p>
						{/if}
						{#if card.story}
							<div class="card-panel-story">
								<!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped, then sanitized (storyText.js) -->
								{@html storyHtml(card.story)}
							</div>
						{/if}
						{#if modifierLine(card)}
							<p class="card-panel-note"><SuitText text={modifierLine(card)} /></p>
						{/if}
						{#if rollLine(card)}
							<p class="card-panel-note">{rollLine(card)}</p>
						{/if}
					</section>
				{/if}
			</div>
		{/if}

		<div class="journal">
			{#if hasAudio}
				<div class="voice-note">
					<p class="voice-label">Voice note</p>
					<AudioPlayer audioData={round.journalEntry.audio} />
				</div>
			{/if}

			{#if hasText}
				<div class="journal-text">{round.journalEntry.text}</div>
			{:else if !hasAudio}
				<p class="no-entry">You didn't write this round. The cards said:</p>
				<ul class="card-prompts">
					{#each round.cards as prompt, index (index)}
						{#if prompt.description}
							<li>
								<span class="prompt-card" class:red={isRedSuit(prompt)} aria-hidden="true"
									><SuitText text={cardShort(prompt)} /></span
								>
								<span class="sr-only">{cardName(prompt)}:</span>
								{prompt.description}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>

		{#if outcome || round.gameOverMessage}
			<GameOverMessage {outcome} message={round.gameOverMessage} isWon={round.isWon} />
		{/if}

		{#if round.finalEntry}
			<FinalLog entry={round.finalEntry} />
		{/if}

		{#if showStats}
			<RoundStats state={round.endState} />
		{/if}
	</article>
{/if}

<style>
	.story-round {
		display: flex;
		flex-direction: column;
		gap: 20px;
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
		font-family: var(--dc-font-body);
	}

	.round-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	/* 28px and up: the display face is legible here (MN-07) */
	.round-title {
		margin: 0;
		font: var(--dc-type-heading);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
		color: var(--dc-text-title);
		text-shadow: none;
	}

	/* The round's cards on one line */
	.card-chips {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card-chips li {
		display: flex;
		align-items: center;
		margin: 0;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 52px;
		min-height: var(--dc-target-min);
		padding: var(--dc-space-xs) 12px;
		background: rgba(255, 255, 255, 0.04);
		border: 1px solid rgba(255, 255, 255, 0.28);
		border-radius: 4px;
		color: var(--dc-text-strong);
		font-family: var(--dc-font-body);
		font-size: 1.125rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition:
			background-color var(--dc-dur-state) ease-out,
			border-color var(--dc-dur-state) ease-out;
	}

	.chip.red {
		color: #ff9ab0;
	}

	.chip.king {
		border-color: color-mix(in srgb, var(--dc-danger) 75%, transparent);
	}

	.chip.ace {
		border-color: color-mix(in srgb, var(--dc-accent) 75%, transparent);
	}

	.chip:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	.chip[aria-expanded='true'] {
		background: color-mix(in srgb, var(--dc-link) 12%, transparent);
		border-color: var(--dc-link);
	}

	.chip-sep {
		padding: 0 var(--dc-space-sm);
		color: var(--dc-text-muted);
	}

	/* The open card's text */
	.card-panel-slot:empty {
		display: none;
	}

	.card-panel {
		padding: var(--dc-space-md) 20px;
		background: var(--dcg-page-surface);
		border-left: 3px solid var(--dc-link);
	}

	.card-panel-title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--dc-space-xs) 12px;
		margin: 0 0 var(--dc-space-sm);
	}

	.card-panel-name {
		font-size: 1rem;
		font-weight: 600;
		color: var(--dc-text-strong);
	}

	.card-panel-type {
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-link);
	}

	/* The card's picture, small: a wide thumbnail framed like the card face */
	.card-panel-art {
		--aug-border-all: var(--dcg-caption-border-width);
		--aug-border-bg: color-mix(in srgb, var(--dc-link) 45%, transparent);
		--aug-tl: var(--dcg-caption-corner);
		--aug-tr: var(--dcg-caption-corner);
		--aug-br: var(--dcg-caption-corner);
		--aug-bl: var(--dcg-caption-corner);

		position: relative;
		width: min(100%, 20rem);
		aspect-ratio: 2 / 1;
		margin: 0 0 12px;
		overflow: hidden;
		background: color-mix(in srgb, var(--dc-link) 8%, transparent);
	}

	.card-panel-art img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.card-panel-desc {
		margin: 0 0 var(--dc-space-sm);
		max-width: var(--dc-measure);
		font: var(--dc-type-lead);
		font-style: italic;
		color: var(--dc-text-strong);
	}

	.card-panel-story {
		max-width: var(--dc-measure);
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	.card-panel-note {
		margin: var(--dc-space-sm) 0 0;
		font-size: 0.875rem;
		color: var(--dc-text-muted);
	}

	/* The player's writing: the heart of the page. Running text keeps the reading measure (about
	   65 characters a line, visual-layout-s-18); the 640px column is for the chips and panels. */
	.journal {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-md);
	}

	.journal-text {
		max-width: var(--dc-measure);
		font-size: 1.125rem;
		line-height: 1.75;
		color: var(--dc-text-strong);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.voice-label {
		margin: 0 0 var(--dc-space-sm);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-muted);
	}

	.no-entry {
		margin: 0;
		font-size: 0.875rem;
		color: var(--dc-text-muted);
	}

	.card-prompts {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card-prompts li {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.7;
		font-style: italic;
		color: var(--dc-text-body);
	}

	.prompt-card {
		flex: 0 0 3ch;
		font-style: normal;
		font-weight: 600;
		font-size: 0.875rem;
		color: var(--dc-text-muted);
	}

	.prompt-card.red {
		color: #ff9ab0;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	@media (max-width: 640px) {
		.story-round {
			gap: var(--dc-space-md);
		}

		.journal-text,
		.card-prompts li {
			font-size: 1rem;
		}
	}

	/* Landscape phones: tighter rhythm, so the cards and the entry's first lines fit the view */
	@media (max-height: 500px) {
		.story-round {
			gap: var(--dc-space-sm);
		}

		.journal-text {
			line-height: 1.6;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chip {
			transition: none;
		}
	}
</style>
