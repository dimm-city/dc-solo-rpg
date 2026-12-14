<script>
	/**
	 * FinalLog - The player's final log, written after the ending, closing the story
	 *
	 * Shown on the last round under how the run ended: its own section, with the voice note
	 * (if one was recorded) and the text in the same reading face as the round entries.
	 *
	 * @component
	 * @example
	 * <FinalLog entry={{ text: 'They are all here. I am not.', audio: null }} />
	 */
	import AudioPlayer from '../AudioPlayer.svelte';

	let { entry = null } = $props();

	const uid = $props.id();
	const headingId = `final-log-${uid}`;
</script>

{#if entry}
	<section class="final-log" aria-labelledby={headingId} data-testid="story-final-log">
		<h3 class="final-log-title" id={headingId}>Final log</h3>

		{#if entry.audio}
			<div class="voice-note">
				<p class="voice-label">Voice note</p>
				<AudioPlayer audioData={entry.audio} />
			</div>
		{/if}

		{#if entry.text}
			<div class="final-log-text">{entry.text}</div>
		{/if}
	</section>
{/if}

<style>
	.final-log {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-md);
		padding-top: var(--dc-space-sm);
		font-family: var(--dc-font-body);
	}

	/* Same small label as "The end" above it (under 28px: Inter, not the display face) */
	.final-log-title {
		margin: 0;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		text-shadow: none;
		color: var(--dc-link);
	}

	.final-log-text {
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

	@media (max-width: 640px) {
		.final-log-text {
			font-size: 1rem;
		}
	}
</style>
