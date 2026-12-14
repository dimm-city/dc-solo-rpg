<script>
	/**
	 * GameOverMessage - How the run ended, closing the last round in story mode
	 *
	 * @component
	 * @example
	 * <GameOverMessage outcome="Taken by the fourth King" message="The machine is silent." />
	 */

	let { outcome = '', message = '', isWon = false } = $props();
</script>

{#if outcome || message}
	<section class="ending" class:won={isWon} aria-label="Ending">
		<p class="ending-kicker">The end</p>
		{#if outcome}
			<p class="ending-outcome">{outcome}</p>
		{/if}
		{#if message}
			<p class="ending-message">{message}</p>
		{/if}
	</section>
{/if}

<style>
	.ending {
		padding: var(--dc-space-lg) 0 var(--dc-space-sm);
		border-top: 1px solid color-mix(in srgb, var(--dc-danger) 45%, transparent);
	}

	.ending.won {
		border-top-color: color-mix(in srgb, var(--dc-accent) 50%, transparent);
	}

	.ending-kicker {
		margin: 0 0 var(--dc-space-xs);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-muted);
	}

	/* Under 28px, so Inter rather than the display face (MN-07) */
	.ending-outcome {
		margin: 0 0 12px;
		font-family: var(--dc-font-body);
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.3;
		color: var(--dc-danger);
	}

	.ending.won .ending-outcome {
		color: var(--dc-accent);
	}

	.ending-message {
		max-width: var(--dc-measure);
		margin: 0;
		font: var(--dc-type-lead);
		font-style: italic;
		color: var(--dc-text-body);
	}
</style>
