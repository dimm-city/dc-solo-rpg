<script>
	/**
	 * FirstRunPanel - the one first-time choice, as a single compact panel.
	 *
	 * Primary: play now (the game teaches through rule tips). Secondary: read the Game Guide
	 * first. Text link: play without tips (they can be turned back on in Settings).
	 */
	import { Button, ButtonRow } from '@dimm-city/ui';
	import { on } from 'svelte/events';

	let { onplay, onreadrules, onskiptips } = $props();
</script>

<section class="instructions-choice-container" aria-labelledby="first-run-title">
	<div class="first-run-panel" data-augmented-ui="tl-clip br-clip border">
		<p class="first-run-brand">Dimm City</p>
		<h1 id="first-run-title" class="first-run-title">Dream Console</h1>
		<!-- Each sentence stays whole: the only break is between them -->
		<p class="first-run-pitch">
			<span class="pitch-sentence">A solo journaling game.</span>
			<span class="pitch-sentence">Draw, roll, write.</span>
		</p>

		<ButtonRow align="center">
			<Button {@attach (button) => on(button, 'click', onplay)}
				>Play<br /><span class="play-detail">The game teaches you as you go.</span></Button
			>
			<Button variant="secondary" {@attach (button) => on(button, 'click', onreadrules)}
				>Read the rules first</Button
			>
		</ButtonRow>

		<button data-dc-focus class="first-run-skip" onclick={onskiptips}
			>I know how to play: skip the tips</button
		>
	</div>
</section>

<style>
	.instructions-choice-container {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100dvh;
		padding: var(--dc-space-xl) max(var(--dc-space-md), env(safe-area-inset-right, 0px))
			var(--dc-space-xl) max(var(--dc-space-md), env(safe-area-inset-left, 0px));
	}

	.first-run-panel {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--dc-space-md);
		width: 100%;
		max-width: 480px;
		padding: clamp(var(--dc-space-lg), 5vw, var(--dc-space-2xl));
		background: color-mix(in srgb, var(--dcg-dialog-surface) 90%, transparent);
		text-align: center;

		--aug-border-all: var(--dcg-dialog-border-width);
		--aug-border-bg: var(--dcg-frame-border);
		--aug-tl: var(--dcg-dialog-corner);
		--aug-br: var(--dcg-dialog-corner);
	}

	.first-run-brand {
		margin: 0;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-body);
	}

	.first-run-title {
		margin: 0;
		font: var(--dc-type-title);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-shadow: none;
		color: var(--dc-text-title);
	}

	.first-run-pitch {
		margin: 0 0 var(--dc-space-sm);
		font: var(--dc-type-body);
		text-wrap: balance;
		color: var(--dc-text-body);
	}

	.pitch-sentence {
		display: inline-block;
		white-space: nowrap;
	}

	/* Play's second line, in sentence case, in the button's own text colour. Narrower than 360px
	   it wraps, balanced: never one word on a line of its own */
	.play-detail {
		font: var(--dc-type-small);
		letter-spacing: 0;
		text-transform: none;
		text-wrap: balance;
	}

	.first-run-skip {
		align-self: center;
		min-height: var(--dc-target-min);
		padding: 0 var(--dc-space-sm);
		background: none;
		border: none;
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
		text-decoration: underline;
		text-underline-offset: var(--dc-link-underline-offset);
		cursor: pointer;
	}

	.first-run-skip:hover {
		color: var(--dc-text-strong);
	}
</style>
