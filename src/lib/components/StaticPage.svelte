<script>
	/**
	 * StaticPage - shell for the reading pages (/about, /how-to): a "Back to home" link,
	 * a screen title and one 720px reading column.
	 *
	 * @prop {string} title Screen title (also the tab title: "<title> · Dream Console")
	 * @prop {import('svelte').Snippet} children Page body
	 */
	import { resolve } from '$app/paths';
	import { appPath } from '../configuration/appPath.js';
	import NeuralBackground from './NeuralBackground.svelte';

	let { title, children } = $props();
</script>

<svelte:head>
	<title>{title} · Dream Console</title>
</svelte:head>

<!-- Behind the page: the motes show in the gaps, never over a button, card or prose (visual-layout-s-08) -->
<NeuralBackground --neural-z="-1" />

<div class="static-page">
	<nav class="static-nav" aria-label="Page">
		<a class="back-link" href={resolve(appPath('/'))}>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="m15 18-6-6 6-6" />
			</svg>
			Back to home
		</a>
	</nav>

	<section class="static-column" aria-labelledby="static-title">
		<h1 id="static-title" class="static-title">{title}</h1>
		{@render children()}
	</section>
</div>

<style>
	.static-page {
		position: relative;
		z-index: 1;
		min-height: 100%;
		padding: var(--space-lg) var(--space-md) var(--space-3xl);
	}

	.static-nav,
	.static-column {
		max-width: var(--content-max, 720px);
		margin: 0 auto;
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		min-height: 44px;
		padding: 0 var(--space-sm) 0 0;
		color: var(--color-neon-cyan);
		font: var(--dc-type-label);
		font-size: 0.875rem;
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
		text-decoration: none;
		transition: color 120ms ease-out;
	}

	.back-link:hover {
		color: #fff;
	}

	.back-link:focus-visible {
		outline: var(--dc-focus-width) solid var(--dc-focus);
		outline-offset: var(--dc-focus-offset);
	}

	.static-column {
		margin-top: var(--space-lg);
		padding: clamp(var(--space-lg), 4vw, var(--space-2xl));
		background: rgba(11, 22, 34, 0.86);
		border: 1px solid rgba(0, 255, 255, 0.22);
		border-radius: 4px;
		font-size: 1rem;
		line-height: 1.6;
	}

	/* Screen title: the display face, at 28px and up */
	.static-title {
		margin: 0 0 var(--space-lg);
		font-size: clamp(1.75rem, 6vw, 2.75rem);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-shadow: none;
		overflow-wrap: normal;
	}

	@media (prefers-reduced-motion: reduce) {
		.back-link {
			transition: none;
		}
	}
</style>
