<script>
	import { Button } from '@dimm-city/ui';
	import { on } from 'svelte/events';

	/**
	 * StoryNavigation - Previous / Next for story mode, pinned to the bottom of the reader
	 *
	 * @component
	 * @example
	 * <StoryNavigation currentRound={2} totalRounds={10} canGoPrevious canGoNext
	 *   onPrevious={prev} onNext={next} />
	 */

	let {
		currentRound = 0,
		totalRounds = 1,
		canGoPrevious = false,
		canGoNext = false,
		onPrevious = () => {},
		onNext = () => {}
	} = $props();
</script>

<nav class="story-navigation" aria-label="Rounds">
	<div class="nav-start">
		<Button
			variant="secondary"
			back
			hint="←"
			disabled={!canGoPrevious}
			aria-label="Previous round"
			{@attach (button) => on(button, 'click', onPrevious)}>Previous</Button
		>
	</div>

	<p class="round-indicator" role="status" aria-live="polite">
		Round <strong>{currentRound + 1}</strong> of {totalRounds}
	</p>

	<div class="nav-end">
		<Button
			hint="→"
			disabled={!canGoNext}
			aria-label="Next round"
			{@attach (button) => on(button, 'click', onNext)}>Next</Button
		>
	</div>

	<p class="keyboard-hints" aria-hidden="true">Esc back to the library</p>
</nav>

<style>
	.story-navigation {
		position: sticky;
		bottom: 0;
		z-index: 2;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: var(--dc-space-sm) var(--dc-space-md);
		/* Full-width bar; its controls line up with the 640px reading column */
		padding: var(--dc-space-sm)
			max(var(--dc-space-md), calc((100% - 640px) / 2), env(safe-area-inset-right, 0px))
			max(var(--dc-space-sm), env(safe-area-inset-bottom, 0px))
			max(var(--dc-space-md), calc((100% - 640px) / 2), env(safe-area-inset-left, 0px));
		background: rgba(8, 12, 18, 0.92);
		border-top: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		font-family: var(--dc-font-body);
	}

	.nav-start {
		justify-self: start;
	}

	.nav-end {
		justify-self: end;
	}

	.round-indicator {
		margin: 0;
		font-size: 0.875rem;
		color: var(--dc-text-muted);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}

	.round-indicator strong {
		font-size: 1.125rem;
		font-weight: 600;
		color: var(--dc-text-strong);
	}

	.keyboard-hints {
		grid-column: 1 / -1;
		justify-self: center;
		margin: 0;
		font-size: 0.75rem;
		color: var(--dc-text-muted);
	}

	/* Touch screens and phones: no keyboard hints */
	@media (hover: none), (max-width: 768px) {
		.keyboard-hints {
			display: none;
		}
	}

	/* Narrow phones: the round count takes a row of its own above the two buttons, which
	   trim their side padding so both fit one row at 320px */
	@media (max-width: 30rem) {
		.story-navigation {
			grid-template-columns: 1fr 1fr;
			--dc-button-padding-inline: var(--dc-space-sm);
		}

		.round-indicator {
			grid-column: 1 / -1;
			grid-row: 1;
			justify-self: center;
		}
	}

	/* Landscape phones: a slimmer bar */
	@media (max-height: 500px) {
		.story-navigation {
			padding-top: var(--dc-space-sm);
			padding-bottom: max(var(--dc-space-sm), env(safe-area-inset-bottom, 0px));
		}
	}
</style>
