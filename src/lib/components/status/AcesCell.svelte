<script>
	/**
	 * AcesCell - Aces n/4 with a pip for each suit, the mirror of Kings
	 *
	 * The pips read ♥ ♠ ♦ ♣ and light as each Ace is drawn. The Ace of Hearts is the gold one:
	 * it unlocks Salvation (the Tokens cell beside it). Every Ace lowers the Salvation roll:
	 * 17+ with one, 14+ with two, 11+ with three. What all four mean depends on the difficulty
	 * (fourAcesRule): on Easy the fourth Ace ends the game after its own Stability check, on
	 * Normal and Hard each Salvation is a Stability check. The threshold (or that rule) is in
	 * the cell's tooltip and its spoken text (acesTooltip, acesSpoken). The count includes an
	 * Ace that is on screen but not yet confirmed; a new Ace pops the count and ignites its pip
	 * for one beat.
	 *
	 * Tiers (acesTier, DP-1-02): rising is hope. Cyan from the first Ace, the tint growing with
	 * each Ace once Salvation is unlocked, and gold for Easy's fourth Ace (the way out).
	 *
	 * @component
	 */
	import { untrack } from 'svelte';
	import { gameState } from '../../stores/gameStore.svelte.js';
	import { ANIMATION_DURATION } from '../../constants/animations.js';
	import { fourthAceWins } from '../../constants/difficulty.js';
	import {
		acesSummary,
		aceSuits,
		fourAcesRule,
		acesTier,
		acesSpoken,
		acesTooltip
	} from './hudTiers.js';

	// Includes an Ace that is on screen but not yet confirmed
	const aces = $derived(
		acesSummary(gameState.acesRevealed + (gameState.pendingUpdates.aceChange || 0))
	);
	const suits = $derived(
		aceSuits({
			count: aces.count,
			aceOfHeartsRevealed: gameState.aceOfHeartsRevealed,
			log: gameState.log
		})
	);
	const litSuits = $derived(suits.filter((pip) => pip.lit).map((pip) => pip.suit));
	const state = $derived({
		count: aces.count,
		heartsAce: gameState.aceOfHeartsRevealed,
		fourthWins: fourthAceWins(gameState)
	});
	const tier = $derived(acesTier(state));
	const spoken = $derived(acesSpoken(state));
	const tooltip = $derived(acesTooltip(state, fourAcesRule(gameState)));

	// A new Ace: the count pops and its suit ignites, for one beat
	let gained = $state(false);
	let igniting = $state(null);
	let previous = untrack(() => litSuits);
	let previousCount = untrack(() => aces.count);
	let timer;
	$effect(() => {
		const lit = litSuits;
		const count = aces.count;
		if (count > previousCount) {
			gained = true;
			igniting = lit.find((suit) => !previous.includes(suit)) ?? null;
			clearTimeout(timer);
			timer = setTimeout(() => {
				gained = false;
				igniting = null;
			}, ANIMATION_DURATION.BEAT);
		}
		previous = lit;
		previousCount = count;
	});
	$effect(() => () => clearTimeout(timer));
</script>

<div
	class="hud-cell aces tier-{tier}"
	class:active={aces.count > 0}
	class:gained
	data-tier={tier}
	data-testid="hud-aces"
	data-need={aces.need ?? ''}
	title={tooltip}
>
	<span class="tint" aria-hidden="true"></span>
	<span class="hud-label" aria-hidden="true">Aces</span>
	<span class="hud-readout" aria-hidden="true">
		<span class="hud-value"
			><span class="led-field"
				><span class="led-off" aria-hidden="true">8</span><span class="led-on current"
					>{aces.count}</span
				></span
			><span class="hud-slash" aria-hidden="true">/</span><span class="hud-max">4</span></span
		>
		<span class="hud-foot hud-icons">
			{#each suits as pip (pip.suit)}
				<svg
					class="pip {pip.suit}"
					class:lit={pip.lit}
					class:igniting={pip.suit === igniting}
					data-suit={pip.suit}
					viewBox="0 0 24 24"
					fill="currentColor"
				>
					{#if pip.suit === 'hearts'}
						<path
							d="M12 20.5S3.5 14.6 3.5 9.1C3.5 6.3 5.6 4.25 8.1 4.25c1.75 0 3.1.95 3.9 2.35.8-1.4 2.15-2.35 3.9-2.35 2.5 0 4.6 2.05 4.6 4.85 0 5.5-8.5 11.4-8.5 11.4z"
						/>
					{:else if pip.suit === 'spades'}
						<path
							d="M12 3c-2.4 3.4-8 6.9-8 11a3.9 3.9 0 0 0 7 2.35L9.8 20.75h4.4L13 16.35A3.9 3.9 0 0 0 20 14c0-4.1-5.6-7.6-8-11z"
						/>
					{:else if pip.suit === 'diamonds'}
						<path d="M12 2.75 19 12l-7 9.25L5 12z" />
					{:else}
						<circle cx="12" cy="7.25" r="4.1" />
						<circle cx="7.1" cy="13.6" r="4.1" />
						<circle cx="16.9" cy="13.6" r="4.1" />
						<path d="M12 10.5 14.4 20.75H9.6z" />
					{/if}
				</svg>
			{/each}
		</span>
	</span>
	<span class="sr-only">{spoken}</span>
</div>

<style>
	/* The tier ladder (DP-1-02): tint colour at its top alpha, value colour, label colour.
	   none: neutral; cyan from the first Ace (no tint while Salvation is locked), the tint
	   growing with each Ace; gold for Easy's fourth (the way out). */
	.aces {
		--pip-color: var(--dc-link);
		--pip-glow: color-mix(in srgb, var(--dc-link) 85%, transparent);
		--key-color: var(--dc-accent);
		--key-glow: color-mix(in srgb, var(--dc-accent) 90%, transparent);
		--tint-color: var(--dc-text-label);
		--tint-alpha: 0;
		--value-color: #f2f4f8;
	}
	.aces:not(.tier-none) {
		--value-color: var(--dc-text-label);
		--label-color: var(--dc-text-label);
	}
	.tier-one {
		--tint-alpha: 0.04;
	}
	.tier-two {
		--tint-alpha: 0.07;
	}
	.tier-three {
		--tint-alpha: 0.1;
	}
	.tier-four {
		--tint-alpha: 0.12;
	}
	.aces.tier-final {
		--tint-color: var(--dc-accent);
		--tint-alpha: 0.12;
		--value-color: var(--dc-accent);
		--label-color: var(--dc-accent);
	}

	/* The pop scales the lit digits only; the ghosts and the max hold still */
	.gained .current {
		animation: acePop var(--dc-dur-beat) var(--dc-ease-enter);
	}

	/* The same footprint as the Kings' skulls (the foot row); dim until its Ace is drawn */
	.pip {
		display: block;
		color: rgba(255, 255, 255, 0.2);
	}

	/* The Ace of Hearts is the key: gold, even while it is still in the deck */
	.pip.hearts {
		--pip-color: var(--key-color);
		--pip-glow: var(--key-glow);
		color: color-mix(in srgb, var(--dc-accent) 32%, transparent);
	}

	.pip.lit {
		color: var(--pip-color);
		filter: drop-shadow(0 0 3px var(--pip-glow));
	}

	/* A newly drawn Ace: one beat of flare */
	.pip.lit.igniting {
		animation: aceIgnite var(--dc-dur-beat) var(--dc-ease-enter);
	}

	@keyframes acePop {
		0% {
			transform: scale(0.6);
			opacity: 0.3;
		}
		50% {
			transform: scale(1.3);
			opacity: 1;
		}
		100% {
			transform: scale(1);
		}
	}

	@keyframes aceIgnite {
		0% {
			transform: scale(0.6);
			opacity: 0.3;
		}
		40% {
			transform: scale(1.45);
			opacity: 1;
			filter: brightness(1.8) drop-shadow(0 0 8px var(--pip-glow));
		}
		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gained .current,
		.pip.lit.igniting {
			animation: none;
		}
	}
</style>
