<script>
	/**
	 * Splash - the Dream Console title card, once per install.
	 *
	 * 1.2s in all: the name rises in (300ms), holds, then one 300ms fade-out from 900ms.
	 * onComplete fires when the fade ends, and the parent unmounts the splash before the
	 * next screen appears, so the two never overlap. Any tap, click or key skips straight
	 * to the fade. Under reduced motion nothing moves: the card shows, then is gone.
	 */
	import { onMount } from 'svelte';

	let { onComplete = () => {} } = $props();

	const TOTAL_MS = 1200;
	const FADE_MS = 300;

	let leaving = $state(false);
	let timers = [];
	let done = false;

	function finish() {
		if (done) return;
		done = true;
		timers.forEach(clearTimeout);
		onComplete();
	}

	function leave() {
		if (leaving) return;
		leaving = true;
		const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		timers.push(setTimeout(finish, reduce ? 0 : FADE_MS));
	}

	onMount(() => {
		timers.push(setTimeout(leave, TOTAL_MS - FADE_MS));
		const skip = () => leave();
		window.addEventListener('pointerdown', skip);
		window.addEventListener('keydown', skip);
		return () => {
			timers.forEach(clearTimeout);
			window.removeEventListener('pointerdown', skip);
			window.removeEventListener('keydown', skip);
		};
	});
</script>

<div class="splash-overlay" class:leaving role="presentation">
	<div class="splash-content">
		<p class="splash-maker">Dimm City</p>
		<h1 class="splash-title">Dream Console</h1>
		<p class="splash-status">Connecting to the ether…</p>
	</div>
</div>

<style>
	.splash-overlay {
		position: fixed;
		inset: 0;
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--dc-space-md);
		background:
			radial-gradient(
				circle at 50% 50%,
				color-mix(in srgb, var(--dc-link) 8%, transparent),
				transparent 70%
			),
			radial-gradient(
				circle at 20% 80%,
				color-mix(in srgb, var(--dc-accent-alt) 10%, transparent),
				transparent 65%
			),
			var(--dc-surface-page);
		opacity: 1;
		transition: opacity var(--dc-dur-overlay) ease-out;
		cursor: default;
	}

	.splash-overlay.leaving {
		opacity: 0;
	}

	.splash-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--dc-space-sm);
		text-align: center;
		animation: splash-in var(--dc-dur-overlay) ease-out both;
	}

	@keyframes splash-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.splash-maker {
		margin: 0;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-accent-alt);
	}

	.splash-title {
		margin: 0;
		font: var(--dc-type-title-banner);
		letter-spacing: var(--dc-type-heading-tracking);
		color: var(--dc-accent);
		text-shadow: var(--dcg-glow-title);
	}

	.splash-status {
		margin: var(--dc-space-sm) 0 0;
		font: var(--dcg-type-mono);
		letter-spacing: var(--dcg-type-mono-tracking);
		color: var(--dc-link);
	}

	@media (prefers-reduced-motion: reduce) {
		.splash-overlay {
			transition: none;
		}

		.splash-content {
			animation: none;
		}
	}
</style>
