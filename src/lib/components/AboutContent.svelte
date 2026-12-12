<script>
	/**
	 * AboutContent - the About text, shown in the About modal and on /about.
	 *
	 * @prop {2|3} [level=3] Heading level of the section titles (3 inside a modal, 2 on a page)
	 * @prop {string} [appVersion]
	 */
	let { level = 3, appVersion = '0.3.0' } = $props();

	const uid = $props.id();
	const headingTag = `h${level}`;
</script>

<div class="about-content">
	<p class="about-lead">
		Dream Console is a solo journaling game for the quiet hours. You draw cards, roll a d20, and
		write what happens.
	</p>

	<section class="about-section" aria-labelledby="about-play-{uid}">
		<svelte:element this={headingTag} class="about-title" id="about-play-{uid}">
			How it plays
		</svelte:element>
		<p>
			It is built on the Wretched and Alone system. A standard <span class="nobreak">52-card</span> deck
			sets the pace and a d20 decides the risk, while every prompt invites you to write your own story
			through the neon streets of Dimm&nbsp;City.
		</p>
	</section>

	<section class="about-section" aria-labelledby="about-credits-{uid}">
		<svelte:element this={headingTag} class="about-title" id="about-credits-{uid}">
			Credits
		</svelte:element>
		<p>Dream Console is made by Dimm&nbsp;City.</p>
		<p class="about-credit">
			This work is based on
			<a href="https://loottheroom.itch.io/wretched" target="_blank" rel="noopener noreferrer"
				>The&nbsp;Wretched</a
			>, product of Chris Bissette and Loot The Room, and licensed under
			<a
				href="https://creativecommons.org/licenses/by/3.0/"
				target="_blank"
				rel="noopener noreferrer">CC&nbsp;Attribution&nbsp;3.0&nbsp;Unported</a
			>.
		</p>
	</section>

	<p class="version-info">Version {appVersion}</p>
</div>

<style>
	/* Running text keeps the reading measure (visual-layout-s-17); the section rules keep the
	   full column */
	.about-content p {
		max-width: var(--measure, 30em);
		margin: 0;
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	/* A compound that must not split at its hyphen (visual-layout-s-19). Not U+2011: Inter's web
	   subset has no glyph for it, so it would be drawn in a fallback font */
	.nobreak {
		white-space: nowrap;
	}

	.about-content p + p {
		margin-top: 12px;
	}

	.about-content .about-lead {
		font-size: 1.125rem;
		margin-bottom: 8px;
	}

	.about-section {
		margin-top: 32px;
		padding-top: 32px;
		border-top: 1px solid rgba(255, 255, 255, 0.14);
	}

	/* A section heading in a reading column: the brand's subheading role */
	.about-title {
		margin: 0 0 12px;
		font: var(--dc-type-subheading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: uppercase;
		text-shadow: none;
		color: var(--dc-text-heading);
	}

	.about-content a {
		color: var(--color-neon-cyan, #00ffff);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.about-content a:focus-visible {
		outline: var(--dc-focus-width) solid var(--dc-focus);
		outline-offset: var(--dc-focus-offset);
	}

	.about-content .version-info {
		max-width: none;
		margin-top: 40px;
		padding-top: 24px;
		border-top: 1px solid rgba(255, 255, 255, 0.14);
		font-family: var(--font-mono, 'Share Tech Mono', ui-monospace, monospace);
		font-size: 0.875rem;
		color: #aebbcc;
	}
</style>
