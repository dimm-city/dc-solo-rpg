<script>
	/**
	 * StoryProgressBar - Where you are in the story, and a way to jump to any round
	 *
	 * A thin track, plus numbered markers on wider screens. A dot under a marker means the
	 * player wrote something that round.
	 *
	 * @component
	 * @example
	 * <StoryProgressBar currentRound={2} totalRounds={10} written={[true, false, true]}
	 *   onJumpToRound={(index) => nav.jumpToRound(index)} />
	 */

	let { currentRound = 0, totalRounds = 1, written = [], onJumpToRound = () => {} } = $props();

	let progress = $derived(((currentRound + 1) / Math.max(1, totalRounds)) * 100);
</script>

<div class="progress-section">
	<div class="progress-track" aria-hidden="true">
		<div class="progress-fill" style="transform: scaleX({progress / 100})"></div>
	</div>
	{#if totalRounds > 1}
		<ol class="progress-markers" aria-label="Jump to a round">
			{#each Array(totalRounds) as _, i (i)}
				<li>
					<button
						type="button"
						class="progress-marker"
						class:active={i === currentRound}
						class:written={written[i]}
						aria-current={i === currentRound ? 'step' : undefined}
						aria-label="Round {i + 1}{written[i] ? ', has a journal entry' : ''}"
						onclick={() => onJumpToRound(i)}
					>
						{i + 1}
					</button>
				</li>
			{/each}
		</ol>
	{/if}
</div>

<style>
	.progress-section {
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
	}

	.progress-track {
		height: 4px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 2px;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		background: linear-gradient(90deg, var(--dc-accent-alt), var(--dc-link));
		transform-origin: left center;
		transition: transform var(--dc-dur-enter) cubic-bezier(0.4, 0, 0.6, 1);
	}

	.progress-markers {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
	}

	.progress-markers li {
		margin: 0;
	}

	.progress-marker {
		position: relative;
		min-width: var(--dc-target-min);
		height: var(--dc-target-min);
		min-height: var(--dc-target-min);
		padding: 0 6px;
		background: rgba(255, 255, 255, 0.04);
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 4px;
		color: var(--dc-text-muted);
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition:
			background-color var(--dc-dur-state) ease-out,
			border-color var(--dc-dur-state) ease-out;
	}

	.progress-marker.written::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 3px;
		width: 4px;
		height: 4px;
		margin-left: -2px;
		border-radius: 50%;
		background: var(--dc-accent-alt);
	}

	.progress-marker:hover {
		border-color: rgba(255, 255, 255, 0.5);
	}

	.progress-marker.active {
		background: color-mix(in srgb, var(--dc-link) 16%, transparent);
		border-color: var(--dc-link);
		color: var(--dc-text-strong);
	}

	/* Phones, and landscape phones: the track is enough; Previous / Next sit at the bottom */
	@media (max-width: 640px), (max-height: 500px) {
		.progress-markers {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.progress-fill,
		.progress-marker {
			transition: none;
		}
	}

	/* Forced colours drop backgrounds: the track gets an outline and the fill, the current
	   round and the journal dot take system colours */
	@media (forced-colors: active) {
		.progress-track,
		.progress-fill,
		.progress-marker.active,
		.progress-marker.written::after {
			forced-color-adjust: none;
		}

		.progress-track {
			background: Canvas;
			outline: 1px solid CanvasText;
		}

		.progress-fill {
			background: Highlight;
		}

		.progress-marker.active {
			background: Highlight;
			border-color: Highlight;
			color: HighlightText;
		}

		.progress-marker.written::after {
			background: CanvasText;
		}

		.progress-marker.active.written::after {
			background: HighlightText;
		}
	}
</style>
