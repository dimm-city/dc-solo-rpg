<script>
	/**
	 * StoryGenerationPanel - the optional AI summary of a finished run.
	 *
	 * Renders a small "Summarise with AI" button (it sits in the story mode header) and one
	 * dialog behind it with two views: the summary, and the AI settings. Closing the settings
	 * (Done, Escape or ×) saves them and goes back to the summary: the library's Dialog closes
	 * itself, so it opens again on the summary.
	 */
	import { tick } from 'svelte';
	import { on } from 'svelte/events';
	import { Button } from '@dimm-city/ui';
	import { Dialog } from '@dimm-city/ui/game';
	import '../settings-rows.css';
	import GeneratedStory from './story/GeneratedStory.svelte';
	import AISettingsForm from './story/AISettingsForm.svelte';
	import { useStoryGeneration } from '#lib/composables/useStoryGeneration.svelte.js';

	let {
		savedGame = null, // Complete saved game object
		saveKey = '' // IndexedDB save key (gameSlug:completed:timestamp)
	} = $props();

	const storyGen = useStoryGeneration(savedGame, saveKey);

	let open = $state(false);
	/** 'summary' or 'settings' */
	let view = $state('summary');
	let form = $state();
	let body = $state();
	let buttonLabel = $derived(storyGen.hasStory ? 'Read AI summary' : 'Summarise with AI');

	async function showView(next) {
		view = next;
		await tick();
		// The button that switched views is gone; put focus on the first control of the new view
		body?.querySelector('select, input, button:not([disabled])')?.focus();
	}

	async function handleClose() {
		if (view !== 'settings') return;
		await form?.save();
		await storyGen.closeSettings(); // re-checks whether a provider is set up
		view = 'summary';
		open = true;
	}

	function openDialog() {
		view = 'summary';
		open = true;
	}
</script>

<Button
	variant="secondary"
	aria-haspopup="dialog"
	data-testid="ai-summary-button"
	{@attach (button) => on(button, 'click', openDialog)}>{buttonLabel}</Button
>

<Dialog bind:open title={view === 'settings' ? 'AI settings' : 'AI summary'} onclose={handleClose}>
	<div bind:this={body}>
		{#if view === 'settings'}
			<AISettingsForm bind:this={form} />
		{:else if storyGen.hasStory}
			<GeneratedStory
				story={storyGen.story}
				isGenerating={storyGen.isGenerating}
				onRegenerate={storyGen.regenerateStory}
			/>
			{#if storyGen.errorMessage}
				<p class="cm-error" role="alert">{storyGen.errorMessage}</p>
			{/if}
		{:else}
			<p class="summary-intro">
				An AI can read your journal and the cards you drew, and retell this run as one short story
				of about 500 words. It uses your own API key, so nothing is sent until you ask.
			</p>

			{#if !storyGen.aiConfigured}
				<div class="cm-btn-group">
					<button data-dc-focus type="button" class="cm-btn" onclick={() => showView('settings')}
						>Set up AI</button
					>
				</div>
			{:else}
				{#if storyGen.ttsAvailable}
					<label class="cm-label read-aloud">
						<span class="dc-focus-switch" data-dc-focus="within"
							><input
								type="checkbox"
								class="cm-switch"
								bind:checked={storyGen.generateAudio}
								disabled={storyGen.isGenerating}
							/></span
						>
						<span>Also record it as narration</span>
					</label>
				{/if}

				<div class="cm-btn-group">
					<button
						data-dc-focus
						type="button"
						class="cm-btn primary"
						onclick={storyGen.generateStory}
						disabled={storyGen.isGenerating}
					>
						{storyGen.isGenerating ? 'Writing…' : 'Write the summary'}
					</button>
					<button data-dc-focus type="button" class="cm-btn" onclick={() => showView('settings')}
						>AI settings</button
					>
				</div>

				<p class="progress" role="status" aria-live="polite">
					{storyGen.isGenerating ? storyGen.progressMessage : ''}
				</p>

				{#if storyGen.errorMessage}
					<p class="cm-error" role="alert">{storyGen.errorMessage}</p>
				{/if}
			{/if}
		{/if}
	</div>
</Dialog>

<style>
	.summary-intro {
		margin: 0;
		max-width: var(--dc-measure);
		color: #d5dfeb;
	}

	.read-aloud {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 16px;
		font-size: 1rem;
		color: #fff;
		cursor: pointer;
	}

	.cm-btn.primary {
		background: linear-gradient(135deg, #831d98, #6d22c7);
		border-color: var(--dc-accent-alt);
		color: var(--dc-accent);
	}

	.cm-btn:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	.progress {
		min-height: 1.5em;
		margin: 12px 0 0;
		font-size: 0.875rem;
		color: #aebbcc;
	}
</style>
