<script>
	/**
	 * AutoJournalTimer - countdown before auto-play moves past the journal.
	 * Typing or recording cancels it (the journal clears timeRemaining). It names where the
	 * countdown goes: the next round, or on the final log the saved entry.
	 *
	 * @component
	 * @example
	 * <AutoJournalTimer timeRemaining={5000} totalTime={10000} />
	 */

	let { timeRemaining = 0, totalTime = 10000, isFinal = false } = $props();

	let fraction = $derived(totalTime > 0 ? Math.min(1, Math.max(0, timeRemaining / totalTime)) : 0);
	let secondsRemaining = $derived(Math.ceil(timeRemaining / 1000));
</script>

{#if timeRemaining > 0}
	<div class="auto-journal-timer" data-testid="auto-journal-timer">
		<p class="timer-text">
			{isFinal ? 'Saving in' : 'Next round in'}
			{secondsRemaining}s · type to stay
		</p>
		<div class="timer-track" aria-hidden="true">
			<div class="timer-bar" style:transform="scaleX({fraction})"></div>
		</div>
	</div>
{/if}

<style>
	.auto-journal-timer {
		width: 100%;
	}

	.timer-text {
		margin: 0 0 var(--dc-space-xs);
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
		text-align: center;
		color: var(--dc-text-muted);
	}

	.timer-track {
		height: 3px;
		background: color-mix(in srgb, var(--dc-link) 12%, transparent);
		overflow: hidden;
	}

	/* Shrinks from the right; transform only, updated every 100ms */
	.timer-bar {
		height: 100%;
		background: linear-gradient(90deg, var(--dc-link), var(--dc-accent-alt));
		transform-origin: left center;
		transition: transform 100ms linear;
	}

	@media (prefers-reduced-motion: reduce) {
		.timer-bar {
			transition: none;
		}
	}
</style>
