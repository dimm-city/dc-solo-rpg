<script>
	/**
	 * GameGuide - the one source of the rules, shown in the Help modal and on /how-to.
	 *
	 * Every rule here is checked against src/lib/services/d20Mechanics.js and
	 * src/lib/stores/gameActions.svelte.js. It describes what happens, not which button to
	 * press, so it stays true when the round flow changes.
	 *
	 * @prop {2|3} [level=3] Heading level of the section titles (3 inside a modal, 2 on a page)
	 * @prop {{ id: string, label: string }[]} [extraContents] Extra chips for sections the host adds
	 * @prop {import('svelte').Snippet} [children] Extra sections, rendered after the rules
	 */
	let { level = 3, extraContents = [], children } = $props();

	const uid = $props.id();
	const headingTag = `h${level}`;

	const drawTable = [
		{ roll: '1', cards: '1\u00a0card' },
		{ roll: '2 to 5', cards: '2\u00a0cards' },
		{ roll: '6 to 10', cards: '3\u00a0cards' },
		{ roll: '11 to 15', cards: '4\u00a0cards' },
		{ roll: '16 to 19', cards: '5\u00a0cards' },
		{ roll: '20', cards: '6\u00a0cards' }
	];

	const stabilityTable = [
		{ roll: '1', result: 'Lose\u00a03\u00a0Stability and\u00a0become Surreal' },
		{ roll: '2 to 5', result: 'Lose 2\u00a0Stability' },
		{ roll: '6 to 10', result: 'Lose 1\u00a0Stability' },
		{ roll: '11 to 19', result: 'No Stability lost' },
		{ roll: '20', result: 'Gain 1\u00a0Stability (max\u00a020) and become Lucid' }
	];

	const salvationTable = [
		{ aces: '1 Ace', target: 'Roll\u00a017\u00a0or higher' },
		{ aces: '2 Aces', target: 'Roll\u00a014\u00a0or higher' },
		{ aces: '3 Aces', target: 'Roll\u00a011\u00a0or higher' },
		{ aces: '4 Aces', target: 'No target: a Stability check, then 1\u00a0Token comes off' }
	];

	const sections = [
		{ id: 'goal', label: 'The goal' },
		{ id: 'rounds', label: 'Rounds and cards' },
		{ id: 'stability', label: 'Stability checks' },
		{ id: 'states', label: 'Lucid and Surreal' },
		{ id: 'salvation', label: 'Salvation' },
		{ id: 'end', label: 'How it ends' },
		{ id: 'difficulty', label: 'Difficulty' }
	];

	const sectionId = (id) => `guide-${uid}-${id}`;

	/**
	 * Svelte action for the phone chip row: marks it while it can scroll further right, so the
	 * cut chip fades out at the edge (and the last one shows in full once scrolled to).
	 */
	function chipRowEdge(node) {
		const update = () => {
			const more = node.scrollLeft + node.clientWidth < node.scrollWidth - 1;
			node.classList.toggle('more-right', more);
		};
		node.addEventListener('scroll', update, { passive: true });
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
		observer?.observe(node);
		update();
		return {
			destroy() {
				node.removeEventListener('scroll', update);
				observer?.disconnect();
			}
		};
	}
	const contents = $derived([
		...sections.map((s) => ({ ...s, id: sectionId(s.id) })),
		...extraContents
	]);

	/** The nearest ancestor that scrolls (the modal body, or the page) */
	function scrollParent(el) {
		for (let node = el.parentElement; node; node = node.parentElement) {
			const { overflowY } = getComputedStyle(node);
			if (
				(overflowY === 'auto' || overflowY === 'scroll') &&
				node.scrollHeight > node.clientHeight
			) {
				return node;
			}
		}
		return document.scrollingElement;
	}

	// Scroll only the scroller: scrollIntoView would also shift overflow-hidden ancestors
	// (the modal frame) when the section is near the end
	function jumpTo(id) {
		const target = document.getElementById(id);
		if (!target) return;
		const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const scroller = scrollParent(target);
		const top =
			target.getBoundingClientRect().top -
			scroller.getBoundingClientRect().top +
			scroller.scrollTop -
			8;
		scroller.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
		target.focus({ preventScroll: true });
	}
</script>

<div class="game-guide">
	<p class="guide-intro">
		Draw cards, write what happens, and try to escape before your Stability runs out. Every roll in
		the game is a d20.
	</p>

	<!-- The row's focus host where it scrolls (Firefox makes it a Tab stop) -->
	<nav class="guide-nav" aria-label="Guide contents" data-dc-focus="scroll">
		<ul use:chipRowEdge>
			{#each contents as item (item.id)}
				<li>
					<button
						data-dc-focus
						type="button"
						class="guide-chip"
						onclick={() => jumpTo(item.id)}
						onfocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
					>
						{item.label}
					</button>
				</li>
			{/each}
		</ul>
	</nav>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('goal')} class="guide-title" tabindex="-1">
			The goal
		</svelte:element>
		<p>
			You start with <strong>20&nbsp;Stability</strong> (your grip on yourself) and
			<strong>10&nbsp;Tokens</strong> (what keeps you trapped). Remove every Token to escape. If Stability
			hits&nbsp;0, or all four Kings are revealed, you lose.
		</p>
		<p>The game teaches the rest as you play. This guide is here whenever you want a reminder.</p>
	</section>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('rounds')} class="guide-title" tabindex="-1">
			Rounds and cards
		</svelte:element>
		<p>Each round starts with the roll for tasks: a d20 that sets how many cards you draw.</p>
		<table class="guide-table">
			<caption class="sr-only">Cards drawn per round</caption>
			<thead><tr><th scope="col">Roll</th><th scope="col">Cards drawn</th></tr></thead>
			<tbody>
				{#each drawTable as row (row.roll)}
					<tr><th scope="row">{row.roll}</th><td>{row.cards}</td></tr>
				{/each}
			</tbody>
		</table>
		<p>What each card does depends on its rank:</p>
		<ul>
			<li><strong>Odd cards</strong> (Ace, 3, 5, 7, 9) call for a Stability check.</li>
			<li>
				<strong>Even cards</strong> (2, 4, 6, 8, 10, Jack, Queen) are quiet moments. Read, breathe, move
				on.
			</li>
			<li><strong>Kings</strong> are the threat. The fourth one ends the game.</li>
		</ul>
		<p>
			A few cards say they do something more: skip their own Stability check, or send a revealed
			King back into the deck.
		</p>
		<p>When the round's cards are done, you write in your journal what happened.</p>
	</section>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('stability')} class="guide-title" tabindex="-1">
			Stability checks
		</svelte:element>
		<p>
			A Stability check is a d20 roll. The roll decides the loss, not the card. The opening roll for
			instability, before the first round, uses the same table.
		</p>
		<table class="guide-table">
			<caption class="sr-only">Stability check results</caption>
			<thead><tr><th scope="col">Roll</th><th scope="col">Result</th></tr></thead>
			<tbody>
				{#each stabilityTable as row (row.roll)}
					<tr><th scope="row">{row.roll}</th><td>{row.result}</td></tr>
				{/each}
			</tbody>
		</table>
	</section>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('states')} class="guide-title" tabindex="-1">
			Lucid and Surreal
		</svelte:element>
		<p>
			Any natural 20&nbsp;makes you <strong>Lucid</strong>; any natural 1&nbsp;makes you
			<strong>Surreal</strong>. That holds for every roll in the game: the opening roll, the roll
			for tasks, Stability checks and Salvation.
		</p>
		<p>
			Lucid: your next roll uses two dice and keeps the higher. Surreal: your next roll uses two
			dice and keeps the lower. Only the die you keep counts, so only it can make you Lucid or
			Surreal.
		</p>
		<p>
			The state is used up by your next roll, whichever roll that is. You are only ever one of the
			two, and a new 1&nbsp;or&nbsp;20&nbsp;replaces the old state.
		</p>
	</section>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('salvation')} class="guide-title" tabindex="-1">
			Salvation
		</svelte:element>
		<p>
			Drawing the <strong>Ace of Hearts</strong> unlocks Salvation. From then on, at the end of each
			round, you roll to remove Tokens. Every Ace you have revealed, the Ace of Hearts included, lowers
			the number you need.
		</p>
		<table class="guide-table">
			<caption class="sr-only">Salvation target by Aces revealed</caption>
			<thead><tr><th scope="col">Aces revealed</th><th scope="col">To succeed</th></tr></thead>
			<tbody>
				{#each salvationTable as row (row.aces)}
					<tr><th scope="row">{row.aces}</th><td>{row.target}</td></tr>
				{/each}
			</tbody>
		</table>
		<p>
			Meeting the target removes 1&nbsp;Token, and a natural 20&nbsp;removes&nbsp;2. Missing it
			changes nothing: a natural 1&nbsp;is a miss too (and makes you Surreal). Tokens only ever
			fall.
		</p>
		<p>
			<strong>With all four Aces there is no target.</strong> Each Salvation roll is then a Stability
			check, read on the Stability table, and 1&nbsp;Token comes off if you still have Stability after
			it. If it takes your last Stability, you fall.
		</p>
		<p>Easy and Hard each change Salvation; see Difficulty below.</p>
	</section>

	<section class="guide-section">
		<svelte:element this={headingTag} id={sectionId('end')} class="guide-title" tabindex="-1">
			How it ends
		</svelte:element>
		<ul>
			<li>
				<strong>You escape</strong> when your last Token is removed (on Easy, also when the fourth Ace
				is revealed and you survive its Stability check).
			</li>
			<li><strong>You fall</strong> when Stability reaches 0.</li>
			<li><strong>You are taken</strong> when the fourth King is revealed.</li>
		</ul>
		<p>Whatever the ending, your journal keeps the story you wrote.</p>
	</section>

	<section class="guide-section">
		<svelte:element
			this={headingTag}
			id={sectionId('difficulty')}
			class="guide-title"
			tabindex="-1"
		>
			Difficulty
		</svelte:element>
		<p>
			Each game has a default difficulty; you can choose your own in Settings, and it applies the
			next time a game begins.
		</p>
		<ul>
			<li>
				<strong>Easy</strong> plays by the Normal rules with two gifts. The Ace of Hearts is already
				revealed, so Salvation is open from the first round. And the fourth Ace ends the game: like every
				Ace it calls for a Stability check, and that check is the last roll you make. If you still have
				Stability after it, you escape, whatever Tokens remain; if it takes your last Stability, you
				fall. A fourth Ace that skips its check frees you outright.
			</li>
			<li>
				<strong>Normal</strong> is everything above: Tokens only ever fall, and you escape by removing
				every one of them.
			</li>
			<li>
				<strong>Hard</strong> changes one thing: a missed Salvation roll adds 1&nbsp;Token (a natural
				1&nbsp;adds&nbsp;2), so Tokens can rise above where they started.
			</li>
		</ul>
	</section>

	{@render children?.()}
</div>

<style>
	/* Reading text: 18px on desktop, 16px on phones (below) */
	.game-guide {
		font: var(--dc-type-lead);
		color: var(--dc-text-strong);
	}

	/* Running text keeps the reading measure (visual-layout-s-17); the chips, tables and section
	   rules keep the full width */
	.guide-intro,
	.guide-section p,
	.guide-section ul {
		max-width: var(--dc-measure);
	}

	.game-guide p,
	.game-guide ul {
		margin: 0 0 var(--dc-space-md);
		color: var(--dc-text-body);
	}

	.game-guide strong {
		color: var(--dc-accent);
		font-weight: 600;
	}

	.guide-intro {
		font-size: 1.125rem;
	}

	.guide-nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
		margin: 0 0 var(--dc-space-sm);
		padding: 0;
		list-style: none;
	}

	.guide-chip {
		/* Its border counts: the focus marks stand 3px off it */
		--dc-focus-host-edge: 1px;
		min-height: var(--dc-target-min);
		padding: var(--dc-space-sm) var(--dc-space-md);
		background: transparent;
		border: 1px solid var(--dc-text-muted);
		border-radius: 22px;
		color: var(--dc-text-strong);
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.guide-chip:hover {
		background: color-mix(in srgb, var(--dc-link) 14%, transparent);
		border-color: var(--dc-link);
	}

	/* Also used by sections a host adds after the rules (see HelpModal) */
	.game-guide :global(.guide-section) {
		margin-top: var(--dc-space-lg);
		padding-top: var(--dc-space-xl);
		border-top: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
	}

	/* A section heading in a reading column: the brand's subheading role */
	.game-guide :global(.guide-title) {
		margin: 0 0 12px;
		font: var(--dc-type-subheading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: uppercase;
		text-shadow: none;
		color: var(--dc-text-heading);
		scroll-margin-top: var(--dc-space-sm);
		outline: none;
	}

	.guide-section ul {
		padding-left: var(--dc-space-lg);
	}

	.guide-section li {
		margin-bottom: var(--dc-space-sm);
		color: inherit;
	}

	.guide-table {
		width: 100%;
		margin: 0 0 var(--dc-space-md);
		border-collapse: collapse;
		font-size: 1rem;
	}

	.guide-table td {
		color: var(--dc-text-body);
	}

	.guide-table th,
	.guide-table td {
		padding: 10px 12px;
		border-bottom: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
		text-align: left;
		line-height: 1.5;
		color: var(--dc-text-strong);
		/* A one-line label sits by the first line of a wrapped value (top, not baseline: the mono
		   and body faces' baselines differ by 1px, and baseline alignment grows every row by it) */
		vertical-align: top;
	}

	.guide-table thead th {
		/* Column heads sit on the rule beneath them, whichever of them wraps */
		vertical-align: bottom;
		font-family: var(--dc-font-body);
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--dc-text-muted);
		border-bottom-color: color-mix(in srgb, var(--dc-text-strong) 30%, transparent);
	}

	.guide-table tbody th {
		width: 9em;
		font-family: var(--dcg-font-mono);
		font-variant-numeric: tabular-nums;
		font-weight: 400;
		color: var(--dc-link);
		white-space: nowrap;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		.game-guide {
			font: var(--dc-type-body);
		}

		.guide-table tbody th {
			width: 6.5em;
		}

		/* One scrolling row instead of three wrapped rows of chips. While more chips lie to the
		   right, the row fades out over its last 32px, so the cut chip reads as "more". */
		/* The row's frame (Firefox's scroll focus host) takes the scroller's whole box: the
		   negative margins sit on it, so its marks never lie over a chip */
		.guide-nav {
			margin: calc(-1 * var(--dc-focus-room)) -20px calc(-1 * var(--dc-focus-room))
				calc(-1 * var(--dc-focus-room));
		}

		.guide-nav ul {
			flex-wrap: nowrap;
			overflow-x: auto;
			/* The scroll box clips on every side: room for the chips' focus marks (focus.css),
			   given back by the frame's negative margins so the row stays where it was */
			margin: 0;
			padding-block: var(--dc-focus-room);
			padding-inline-start: var(--dc-focus-room);
			padding-inline-end: 20px;
			/* The fade is off while a chip has focus, so focus scrolls a chip only its marks'
			   room (and 3px) clear of the edge, and a wide chip at large text fits whole */
			scroll-padding-inline: 0;
			scrollbar-width: none;
		}

		.guide-chip {
			scroll-margin-inline: calc(var(--dc-focus-room) + 3px);
		}

		/* While a chip has keyboard focus the fade is off, so a chip nearly as wide as the row
		   (large text) keeps all four marks */
		.guide-nav ul:global(.more-right):not(:has(:focus-visible)) {
			-webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent);
			mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent);
		}

		/* Items keep their width (one line each) but never grow wider than the row: at large text
		   a chip that would wraps to two lines, so it scrolls fully into view, marks and all */
		.guide-nav li {
			flex: none;
			max-width: 100%;
		}

		.guide-chip {
			max-width: 100%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.guide-chip {
			transition: none;
		}
	}
</style>
