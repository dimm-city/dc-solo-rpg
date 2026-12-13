<script>
	/**
	 * StepAction - The one primary button of a round step, always in the same slot
	 *
	 * GameScreen mounts it once, outside the per-screen {#key} block: moving to the next
	 * step changes only its label (a 120ms crossfade), so the button never blinks out.
	 *
	 * The button is one fixed frame (the library Button's, 44px at the least, 46px with a one-line label) with a one-line verb label (DP-1-05). Its text and its
	 * accessible name are the label alone.
	 *
	 * `hint` is the Lucid/Surreal modifier the roll will use ("Lucid · two dice, keep the
	 * higher"). It sits on its own line directly above the button, in the HUD's colour with the
	 * HUD's arrow. The line is always there (empty when there is no hint), so a hint appearing
	 * moves nothing; while it shows, the button is described by it.
	 *
	 * `changed` briefly highlights a button that has just changed meaning (GameScreen ignores
	 * presses for that moment, so a press meant for the old button never lands on the new one).
	 * `advancing` means the game is about to move on by itself (a result hold): a thin line along
	 * the bottom of the button runs out as `advanceProgress()` goes from 0 to 1. It follows the
	 * hold's own clock, so it stops while the hold is paused and never drifts from it. While the
	 * hold waits for the voice to finish reading the result (`advanceWaiting`), the line is full
	 * and dimmed: the countdown has not started.
	 *
	 * @component
	 */

	import { fade } from 'svelte/transition';
	import { on } from 'svelte/events';
	import { Button, ButtonRow } from '@dimm-city/ui';
	import { ANIMATION_DURATION } from '../../constants/animations.js';

	let {
		text,
		hint = null,
		onclick,
		disabled = false,
		busy = false,
		changed = false,
		advancing = false,
		advanceProgress = () => 0,
		advancePaused = false,
		advanceWaiting = false,
		testid,
		id = undefined
	} = $props();

	/** The label swap: a 120ms state change (shorter than FAST), or instant under reduced motion */
	const LABEL_SWAP_MS = Math.min(120, ANIMATION_DURATION.FAST);
	const reduceMotion =
		typeof window !== 'undefined' &&
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
	const swap = { duration: reduceMotion ? 0 : LABEL_SWAP_MS };

	/** The shown label: a trailing number stays with its word ("Begin round 1"); the
	 *  aria-label keeps the plain text */
	const shownText = $derived(text?.replace(/ (\d+)$/, '\u00a0$1'));

	// During the swap the face keeps the height it had, so a shorter new label (with large text,
	// fewer lines) never
	// cuts off the outgoing one; it settles once the swap is over. The outgoing label also stays
	// where it was: lifted out of the line, it would centre without the mark and move sideways
	let actionEl = $state();
	let heldText;
	let heldCentre;
	const releaseHeight = () =>
		actionEl?.querySelector('.dc-button__face')?.style.removeProperty('min-height');
	const centreOf = (el) => {
		const r = el.getBoundingClientRect();
		return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
	};
	$effect.pre(() => {
		const next = text;
		const face = actionEl?.querySelector('.dc-button__face');
		const changedText = heldText !== undefined && next !== heldText;
		heldText = next;
		if (!face || !changedText || !swap.duration) return;
		face.style.minHeight = `${face.offsetHeight}px`;
		const main = actionEl.querySelector('.label:not([inert]) .label-main');
		heldCentre = main ? centreOf(main) : undefined;
	});
	/** @param {Event} event the outgoing label's outrostart (it is inert, lifted out of the line) */
	const holdPlace = (event) => {
		const label = /** @type {HTMLElement} */ (event.currentTarget);
		const main = label.querySelector('.label-main');
		if (!heldCentre || !main) return;
		const now = centreOf(main);
		label.style.translate = `${heldCentre.x - now.x}px ${heldCentre.y - now.y}px`;
	};

	/** A plain space before the mark (Svelte would trim one written in the markup) */
	const BREAK_SPACE = ' ';

	/** The modifier's name and the rest ("Surreal", " · two dice, keep the lower"): with a
	 *  notice on the board too and large text, only the name shows */
	const hintCut = $derived(hint ? hint.indexOf(' · ') : -1);
	const hintName = $derived(hintCut < 0 ? hint : hint.slice(0, hintCut));
	const hintDetail = $derived(hintCut < 0 ? '' : hint.slice(hintCut));

	/** Which modifier the hint names: its colour and its HUD arrow */
	const hintKind = $derived(hint ? (hint.startsWith('Surreal') ? 'surreal' : 'lucid') : null);
	const HINT_ID = 'step-hint';

	// The HUD's arrows (status/RollCell.svelte): up for Lucid, down for Surreal
	const ARROW = {
		lucid: 'M12 3.25 19.75 11h-4.9v9.75h-5.7V11H4.25z',
		surreal: 'M12 20.75 4.25 13h4.9V3.25h5.7V13h4.9z'
	};

	// The run-out line: what is left of the hold, read from its clock every frame. Under reduced
	// motion it steps down in quarters instead of gliding (like the card's auto-play hold line).
	let remaining = $state(1);
	$effect(() => {
		if (!advancing) return;
		let frame;
		const tick = () => {
			const progress = Math.min(1, Math.max(0, advanceProgress()));
			remaining = 1 - (reduceMotion ? Math.floor(progress * 4) / 4 : progress);
			frame = requestAnimationFrame(tick);
		};
		tick();
		return () => cancelAnimationFrame(frame);
	});
</script>

<div class="step-action" class:changed {id} bind:this={actionEl}>
	<!-- The modifier the roll will use: always a line, so it appearing moves nothing -->
	<p
		class="step-hint {hintKind ?? ''}"
		class:empty={!hint}
		id={HINT_ID}
		data-testid="roll-modifier"
		aria-hidden={hint ? undefined : 'true'}
	>
		{#if hint}
			<svg class="hint-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
				<path d={ARROW[hintKind]} />
			</svg>
			<span class="hint-text">{hintName}<span class="hint-detail">{hintDetail}</span></span>
		{:else}
			&nbsp;
		{/if}
	</p>
	<ButtonRow align="center">
		<Button
			{disabled}
			{busy}
			hint="Space"
			aria-label={text}
			aria-describedby={hint ? HINT_ID : undefined}
			data-testid={testid}
			{@attach (button) => on(button, 'click', (event) => onclick?.(event))}
		>
			<span class="label-stack" aria-hidden="true">
				{#key text}
					<span
						class="label"
						in:fade={swap}
						out:fade={swap}
						onoutrostart={holdPlace}
						onoutroend={releaseHeight}
					>
						<span class="label-main">{shownText}</span>
					</span>
				{/key}
			</span><span class="sp-break">{BREAK_SPACE}</span><span class="sp-glue">&nbsp;</span
			>{#if advancing}
				<span
					class="advance-line"
					class:paused={advancePaused}
					class:waiting={advanceWaiting}
					style:transform="scaleX({remaining})"
					data-testid="step-advance"
					aria-hidden="true"
				></span>
			{/if}
		</Button>
	</ButtonRow>
</div>

<style>
	.step-action {
		/* The shared Button, sized for the step slot: a frame of one width from step to
		   step (filling the row on a phone), the row with no space above it (the hint line is
		   the space), and room below it for the plate and the focus ring */
		--dc-button-min-width: min(100%, 30rem);
		--dc-gap-actions: 0;

		container: step-action / inline-size;
		display: grid;
		justify-items: stretch;
		width: 100%;
		padding-block-end: var(--dc-space-md);
		box-sizing: border-box;
	}

	/* Narrow rows, and large text (30rem is 960px at 200%): smaller side padding, so a long
	   label fits the row instead of pushing the face past the screen's edge */
	@media (max-width: 30rem) {
		.step-action {
			--dc-button-padding-inline: var(--dc-space-sm);
		}
	}

	/* The modifier line: its own reserved line above the button, sentence case, in the HUD's
	   colour for the modifier (14.5:1 and 8.3:1 on the table) */
	.step-hint {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		box-sizing: border-box;
		width: 100%;
		/* One 20px line; with large text a long modifier wraps (and the anchor's measured
		   reserve grows with it) rather than widening the column past the screen */
		min-height: 20px;
		margin: 0 0 var(--dc-space-xs);
		padding-inline: var(--dc-space-md);
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		font-weight: 600;
		/* 20px at the default size (14px text), in step with larger text */
		line-height: calc(20 / 14);
		letter-spacing: 0.02em;
		text-transform: none;
		text-align: center;
		text-wrap: balance;
		color: #00ffaa;
		text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9);
		pointer-events: none;
	}

	.step-hint.surreal {
		color: #f07cff;
	}

	.step-hint.empty {
		visibility: hidden;
	}

	.hint-arrow {
		flex: none;
		/* 12px at the default 14px, in step with larger text */
		width: calc(12em / 14);
		height: calc(12em / 14);
	}

	/* The label is inline text, so with large text it wraps with the shared Button's mark and
	   the » never takes a line of its own. During the swap the outgoing label (Svelte marks it
	   inert) lies over the new one, so the crossfade has no layout jump */
	.label-stack {
		display: inline;
	}

	.label {
		display: inline;
	}

	/* The space before the mark: one the line may break at, so the button keeps its row's width
	   at the default size; under 15rem (large text) a no-break space, so the » never takes a
	   line of its own (see the 15rem block) */
	.sp-glue {
		display: none;
	}

	/* Global: Svelte sets inert at run time, so the compiler would drop a scoped selector */
	.label-stack > :global([inert]) {
		position: absolute;
		/* The whole face (its plate is the positioning box): the outgoing label keeps its own
		   lines, centred where it was, however short the new label is */
		inset: 0;
		padding-inline: var(--dc-button-padding-inline);
		display: flex;
		align-items: center;
		justify-content: center;
		text-wrap: balance;
	}

	/* Large text on a phone (the row under 15rem, never at the default size: the narrowest row
	   is 248px, 15.5rem, the landscape action column; 304px, 19rem, in portrait):
	   room for the last word and its mark on one line, a caption in two lines, and the empty
	   caption line one 20px line, as at the default size (with large text a caption wraps past
	   any reserve, so a full-size empty line only costs the panel) */
	@container step-action (max-width: 15rem) {
		.sp-break {
			display: none;
		}

		.sp-glue {
			display: inline;
		}

		/* A last word too long for the row may break inside itself rather than push the face
		   past the screen's edge */
		.step-action :global(.dc-button__label) {
			overflow-wrap: anywhere;
		}

		/* With a notice on the board too, the caption is the modifier's name, as on the HUD; its
		   rule stays for screen readers */
		:global(.main-screen-area:has(.notice-tab)) .hint-detail {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			white-space: nowrap;
			clip-path: inset(50%);
		}

		.step-action :global([data-dc='button']) {
			--dc-button-padding-inline: var(--dc-space-xs);
			--dc-button-mark-gap: 0.25em;
			/* Room above and below the label: the panel keeps a body line */
			--dc-button-padding-block: 0.625rem 0.5rem;
		}

		/* Half the room below the button (16px of 32px): still clear of the plate and the
		   focus marks */
		.step-action :global([data-dc='button-row']) {
			margin-block-end: calc(-0.5 * var(--dc-space-md));
		}

		.step-hint {
			padding-inline: var(--dc-space-xs);
		}

		.step-hint.empty {
			line-height: 20px;
		}
	}

	/* The button has just changed meaning: a short highlight while presses are held off. It
	   ignores the pointer meanwhile, so a mouse's hover never hides the highlight */
	.step-action.changed :global([data-dc='button']) {
		filter: brightness(1.4);
		pointer-events: none;
	}

	/* The game moves on by itself: a thin line inside the frame runs out, right to left, like the
	   card's auto-play hold line (its scale is set from the hold's clock in the script) */
	.advance-line {
		position: absolute;
		left: 18px;
		right: 18px;
		bottom: 10px;
		height: 2px;
		border-radius: 1px;
		background: currentColor;
		opacity: 0.7;
		transform-origin: left center;
		pointer-events: none;
	}

	/* Waiting for the voice: the line is full and dim, so it never reads as a countdown */
	.advance-line.waiting {
		opacity: 0.5;
	}

	/* Landscape phones: the 14px label in the action column, and a 12px hint that fits it */
	@media (max-height: 500px) and (orientation: landscape) {
		.step-hint {
			font-size: 0.75rem;
			padding-inline: var(--dc-space-sm);
			gap: var(--dc-space-xs);
		}

		.step-action {
			--dc-button-padding-inline: 16px;
		}
	}
</style>
