<script>
	/**
	 * StatusHUD - The game status in one row: Stability, Kings, Roll, Cards, Aces, Tokens.
	 *
	 * The library's Hud and HudCell draw it (the frame, the LED numbers, the tones, the mark and
	 * the hidden word for a tone). This file only works out each cell's value and tone from the
	 * game state, and gives the cells that count marks (skulls, suits, the roll modifiers) their
	 * own foot. The row stays mounted for the whole game, under the card and journal overlays.
	 *
	 * The cells' feedback is Solo's own (the library draws none): a drop in Stability washes its cell
	 * red and shakes the number for one beat; a new King lights its skull (a King sent back into the
	 * deck runs it in reverse, the fourth flares all four in turn); a new Ace lights its suit and
	 * pops the count; the Ace of Hearts unlocks Tokens with a gold wash and ring; a new Lucid or
	 * Surreal lights its arrow. All run on the library's motion tokens and are instant (a colour
	 * only, no movement) under reduced motion.
	 *
	 * The tones (hudTiers.js): Stability is success (16 and up), warning (5-15) or danger (4 or
	 * less); Kings turn danger at 3.
	 *
	 * @component
	 */
	import { untrack } from 'svelte';
	import { Hud, HudCell } from '@dimm-city/ui/game';
	import { ANIMATION_DURATION } from '../../constants/animations.js';
	import { gameState } from '../../stores/gameStore.svelte.js';
	import { diceState } from '../../stores/diceStore.svelte.js';
	import { fourthAceWins } from '../../constants/difficulty.js';
	import skull from '../../assets/skull-color-64.png';
	import {
		DECK_SIZE,
		DEFAULT_STARTING_TOKENS,
		MAX_STABILITY,
		acesSpoken,
		aceSuits,
		acesSummary,
		acesTooltip,
		describeTwoDiceRoll,
		fourAcesRule,
		kingsTier,
		rollModifiers,
		stabilityTone,
		tokenMeter,
		tokensSpoken
	} from './hudTiers.js';

	// Stability
	const stability = $derived(gameState.tower);

	// Kings include one on screen but not yet confirmed
	const kings = $derived(
		Math.max(0, Math.min(4, gameState.kingsRevealed + (gameState.pendingUpdates.kingsChange || 0)))
	);
	const kingsLabel = $derived(gameState.config?.labels?.failureCounters ?? 'Kings');

	// Roll: "--" before the first roll and while a roll is in flight
	const hasRolled = $derived(gameState.diceRoll > 0);
	const inFlight = $derived(diceState.isRolling || !!diceState.staticRoll);
	const showRoll = $derived(hasRolled && !inFlight);
	const detail = $derived(describeTwoDiceRoll(diceState.lastRoll, gameState.diceRoll));
	const mods = $derived(rollModifiers(gameState));
	const rollText = $derived.by(() => {
		if (inFlight) return 'rolling';
		if (!hasRolled) return 'none yet';
		const natural = gameState.diceRoll === 20 || gameState.diceRoll === 1 ? ', natural' : '';
		return `${gameState.diceRoll}${detail ? `, ${detail}` : ''}${natural}`;
	});
	const modText = $derived(
		mods
			.filter((mod) => mod.on)
			.map((mod) => (mod.kind === 'lucid' ? 'Lucid' : 'Surreal'))
			.join(', ')
	);
	const ARROW = {
		lucid: 'M12 3.25 19.75 11h-4.9v9.75h-5.7V11H4.25z',
		surreal: 'M12 20.75 4.25 13h4.9V3.25h5.7V13h4.9z'
	};

	// Cards
	const cards = $derived(gameState.deck?.length || 0);

	// Aces include one on screen but not yet confirmed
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
	const acesState = $derived({
		count: aces.count,
		heartsAce: gameState.aceOfHeartsRevealed,
		fourthWins: fourthAceWins(gameState)
	});

	// Tokens: locked until the Ace of Hearts
	const unlocked = $derived(gameState.aceOfHeartsRevealed);
	const tokens = $derived(Math.max(0, gameState.tokens));
	const start = $derived(gameState.config?.options?.startingTokens || DEFAULT_STARTING_TOKENS);
	const meter = $derived(tokenMeter(tokens, start));
	const tokensLabel = $derived(gameState.config?.labels?.successCounters ?? 'Tokens');

	// ---- Feedback (one beat each; the timers clear the data hooks the CSS reads) ----
	const BEAT = ANIMATION_DURATION.BEAT;
	const FINALE_STAGGER = 250;
	// The fourth King: a hold, then four flares 250ms apart; the whole sequence ends within the maximum
	const FINALE_DELAY = ANIMATION_DURATION.SEQUENCE_MAX - 3 * FINALE_STAGGER - BEAT;

	// Stability dropped: red wash and shake
	let hit = $state(false);
	let previousStability = untrack(() => stability);
	let hitTimer;
	$effect(() => {
		const current = stability;
		if (current < previousStability) {
			hit = true;
			clearTimeout(hitTimer);
			hitTimer = setTimeout(() => (hit = false), BEAT);
		}
		previousStability = current;
	});

	// Kings: the skull that just lit, the skulls that just went dark, the fourth-King finale
	let igniting = $state(-1);
	let dimFrom = $state(-1);
	let dimTo = $state(-1);
	let finale = $state(false);
	let previousKings = untrack(() => kings);
	let kingsTimer;
	$effect(() => {
		const current = kings;
		if (current === previousKings) return;
		const rising = current > previousKings;
		igniting = rising ? current - 1 : -1;
		finale = rising && current === 4;
		dimFrom = rising ? -1 : current;
		dimTo = rising ? -1 : previousKings;
		clearTimeout(kingsTimer);
		kingsTimer = setTimeout(
			() => {
				igniting = -1;
				dimFrom = dimTo = -1;
				finale = false;
			},
			finale ? ANIMATION_DURATION.SEQUENCE_MAX : BEAT
		);
		previousKings = current;
	});

	// Aces: the count pops and the new suit lights
	let gained = $state(false);
	let igniteSuit = $state(null);
	let previousSuits = untrack(() => suits.filter((pip) => pip.lit).map((pip) => pip.suit));
	let previousAces = untrack(() => aces.count);
	let acesTimer;
	$effect(() => {
		const litNow = suits.filter((pip) => pip.lit).map((pip) => pip.suit);
		const count = aces.count;
		if (count > previousAces) {
			gained = true;
			igniteSuit = litNow.find((suit) => !previousSuits.includes(suit)) ?? null;
			clearTimeout(acesTimer);
			acesTimer = setTimeout(() => {
				gained = false;
				igniteSuit = null;
			}, BEAT);
		}
		previousAces = count;
		previousSuits = litNow;
	});

	// Tokens: the Ace of Hearts unlocks them (the Salvation moment)
	let unlocking = $state(false);
	let wasUnlocked = untrack(() => unlocked);
	let unlockTimer;
	$effect(() => {
		const now = unlocked;
		if (now && !wasUnlocked) {
			unlocking = true;
			clearTimeout(unlockTimer);
			unlockTimer = setTimeout(
				() => (unlocking = false),
				ANIMATION_DURATION.BEAT + ANIMATION_DURATION.ENTER
			);
		}
		wasUnlocked = now;
	});

	// Roll: the modifier that just came on lights for one beat; one that is used up only dims
	let igniteMod = $state(null);
	let wasLucid = untrack(() => gameState.isLucid);
	let wasSurreal = untrack(() => gameState.isSurreal);
	let modTimer;
	$effect(() => {
		const lucid = gameState.isLucid;
		const surreal = gameState.isSurreal && !lucid;
		const on = lucid && !wasLucid ? 'lucid' : surreal && !wasSurreal ? 'surreal' : null;
		wasLucid = lucid;
		wasSurreal = surreal;
		if (on) {
			igniteMod = on;
			clearTimeout(modTimer);
			modTimer = setTimeout(() => (igniteMod = null), BEAT);
		}
	});

	$effect(() => () => {
		clearTimeout(hitTimer);
		clearTimeout(kingsTimer);
		clearTimeout(acesTimer);
		clearTimeout(unlockTimer);
		clearTimeout(modTimer);
	});

	/** The words after the label ("8 of 20, low"), from the full spoken line */
	const after = (spoken, label) => spoken.slice(label.length + 1);
</script>

{#snippet skulls()}
	{#each [0, 1, 2, 3] as i (i)}
		<img
			class="skull"
			class:lit={i < kings}
			class:igniting={i === igniting}
			class:dimming={i >= dimFrom && i < dimTo}
			class:finale
			data-pulse={kings}
			style="--i: {i}; --finale-delay: {FINALE_DELAY}ms; --finale-stagger: {FINALE_STAGGER}ms"
			src={skull}
			alt=""
			width="16"
			height="16"
		/>
	{/each}
{/snippet}

{#snippet arrows()}
	{#each mods as mod (mod.kind)}
		<svg
			class="mod {mod.kind}"
			class:on={mod.on}
			class:igniting={mod.on && igniteMod === mod.kind}
			viewBox="0 0 24 24"
			fill="currentColor"
			data-testid="roll-{mod.kind}"
			aria-hidden="true"
		>
			<path d={ARROW[mod.kind]} />
		</svg>
	{/each}
{/snippet}

{#snippet suitPips()}
	{#each suits as pip (pip.suit)}
		<svg
			class="pip {pip.suit}"
			class:lit={pip.lit}
			class:igniting={pip.suit === igniteSuit}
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
{/snippet}

{#snippet lock()}
	<svg
		class="lock"
		data-testid="tokens-lock"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
		<path d="M7 11V7a5 5 0 0 1 10 0v4" />
	</svg>
{/snippet}

<div class="status-hud" data-testid="hud">
	<Hud label="Game status">
		<HudCell
			label="Stability"
			value={stability}
			max={MAX_STABILITY}
			tone={stabilityTone(stability)}
			fraction={Math.max(0, Math.min(1, stability / MAX_STABILITY))}
			data-testid="hud-stability"
			data-hud-fx={hit ? 'hit' : undefined}
			data-hud-state={stability <= 4 ? 'critical' : undefined}
		/>
		<HudCell
			label={kingsLabel}
			value={kings}
			max={4}
			tone={kingsTier(kings) === 'urgent' ? 'danger' : 'neutral'}
			foot={skulls}
			data-testid="hud-kings"
		/>
		<HudCell
			label="Roll"
			value={showRoll ? gameState.diceRoll : '--'}
			digits={2}
			valueText={rollText + (modText ? `. ${modText} pending` : '')}
			foot={arrows}
			data-testid="hud-roll"
		/>
		<HudCell
			label="Cards"
			value={cards}
			digits={2}
			fraction={Math.max(0, Math.min(1, cards / DECK_SIZE))}
			valueText="{cards} of {DECK_SIZE} left"
			data-testid="hud-cards"
		/>
		<HudCell
			label="Aces"
			value={aces.count}
			max={4}
			valueText={after(acesSpoken(acesState), 'Aces')}
			foot={suitPips}
			data-testid="hud-aces"
			data-hud-fx={gained ? 'gained' : undefined}
			data-need={aces.need ?? ''}
			title={acesTooltip(acesState, fourAcesRule(gameState))}
		/>
		<HudCell
			label={tokensLabel}
			value={tokens}
			max={start}
			valueText={after(tokensSpoken({ unlocked, tokens, start, label: tokensLabel }), tokensLabel)}
			fraction={unlocked ? meter.fraction : undefined}
			foot={unlocked ? undefined : lock}
			data-testid="hud-tokens"
			data-hud-fx={unlocking ? 'unlock' : undefined}
		/>
	</Hud>
</div>

<style>
	/* The game's own marks in a cell's foot: skulls, suits and the roll modifiers, unlit
	   until they count */
	.skull,
	.pip,
	.mod,
	.lock {
		flex: none;
		width: 1rem;
		height: 1rem;
	}

	.skull,
	.pip,
	.mod {
		opacity: 0.35;
	}

	.skull.lit,
	.pip.lit,
	.mod.on {
		opacity: 1;
	}

	.pip.hearts,
	.pip.diamonds {
		color: var(--dc-danger);
	}

	.mod.lucid.on {
		color: var(--dc-success);
	}

	.mod.surreal.on {
		color: var(--dc-accent-alt);
	}

	/* ---- Feedback: one beat on the library's motion tokens ---- */

	/* The cell's own layers (the library's cell has no pseudo-elements; it clips its content):
	   the wash is ::after, the unlock ring ::before. These reach the library cell through the
	   data-hud-fx hook, so they are a listed deviation. */
	:global(.dcg-hud-cell[data-hud-fx='hit']::after),
	:global(.dcg-hud-cell[data-hud-fx='unlock']::after),
	:global(.dcg-hud-cell[data-hud-fx='unlock']::before) {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0;
	}

	:global(.dcg-hud-cell[data-hud-fx='hit']::after) {
		background: var(--dc-danger);
		animation: hud-hit-wash var(--dc-dur-beat) var(--dc-ease-enter);
	}

	:global(.dcg-hud-cell[data-hud-fx='hit'] .dcg-hud-cell__readout) {
		animation: hud-hit-shake var(--dc-dur-beat) var(--dc-ease-enter);
	}

	:global(.dcg-hud-cell[data-hud-fx='unlock']::after) {
		background: var(--dc-accent);
		animation: hud-unlock-wash var(--dc-dur-beat) var(--dc-ease-enter);
	}

	:global(.dcg-hud-cell[data-hud-fx='unlock']::before) {
		border: var(--dc-hairline-width) solid var(--dc-accent);
		animation: hud-unlock-ring var(--dc-dur-beat) var(--dc-ease-enter) var(--dc-dur-enter);
	}

	:global(.dcg-hud-cell[data-hud-fx='unlock'] .dcg-hud-cell__readout) {
		animation: hud-unlock-strike var(--dc-dur-beat) var(--dc-ease-enter) backwards;
	}

	:global(.dcg-hud-cell[data-hud-fx='gained'] .dcg-hud-cell__lit) {
		animation: hud-pop var(--dc-dur-beat) var(--dc-ease-enter);
	}

	.pip.lit.igniting,
	.mod.on.igniting {
		animation: hud-ignite var(--dc-dur-beat) var(--dc-ease-enter);
	}

	/* A King back in the deck: the ignite in reverse */
	.skull.dimming {
		animation: hud-ignite var(--dc-dur-beat) var(--dc-ease-enter) reverse;
	}

	@keyframes hud-hit-wash {
		from {
			opacity: 0.5;
		}
		to {
			opacity: 0;
		}
	}

	@keyframes hud-hit-shake {
		0%,
		100% {
			transform: translateX(0);
		}
		20% {
			transform: translateX(-2px);
		}
		40% {
			transform: translateX(2px);
		}
		60% {
			transform: translateX(-2px);
		}
		80% {
			transform: translateX(1px);
		}
	}

	@keyframes hud-unlock-wash {
		from {
			opacity: 0.55;
		}
		to {
			opacity: 0;
		}
	}

	@keyframes hud-unlock-ring {
		from {
			opacity: 0;
			transform: scale(1.4);
		}
		50% {
			opacity: 0.9;
		}
		to {
			opacity: 0;
			transform: scale(1);
		}
	}

	@keyframes hud-unlock-strike {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	@keyframes hud-pop {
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

	@keyframes hud-ignite {
		0% {
			transform: scale(0.6);
			opacity: 0.25;
		}
		40% {
			transform: scale(1.45);
			opacity: 1;
			filter: brightness(1.8);
		}
		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	/* The alert loops, slower than a beat (the library's ambient time scaled): the lit skulls pulse
	   harder and faster with each King; at 4 Stability or less the bar and the cell's tint breathe */
	.skull.lit {
		--pulse-scale: 1;
		--pulse-time: 0s;
	}

	.skull.lit[data-pulse='1'] {
		--pulse-scale: 1.04;
		--pulse-time: calc(var(--dcg-dur-ambient) * 0.375);
	}

	.skull.lit[data-pulse='2'] {
		--pulse-scale: 1.08;
		--pulse-time: calc(var(--dcg-dur-ambient) * 0.275);
	}

	.skull.lit[data-pulse='3'] {
		--pulse-scale: 1.12;
		--pulse-time: calc(var(--dcg-dur-ambient) * 0.175);
	}

	.skull.lit[data-pulse='4'] {
		--pulse-scale: 1.16;
		--pulse-time: calc(var(--dcg-dur-ambient) * 0.1125);
	}

	.skull.lit {
		animation: hud-pulse var(--pulse-time) ease-in-out infinite;
	}

	/* A newly lit skull flares for a beat, then joins the pulse */
	.skull.lit.igniting {
		animation:
			hud-ignite var(--dc-dur-beat) var(--dc-ease-enter),
			hud-pulse var(--pulse-time) ease-in-out var(--dc-dur-beat) infinite;
	}

	.skull.finale.lit {
		animation:
			hud-ignite var(--dc-dur-beat) var(--dc-ease-enter)
				calc(var(--finale-delay) + var(--i) * var(--finale-stagger)) backwards,
			hud-pulse var(--pulse-time) ease-in-out
				calc(var(--finale-delay) + 3 * var(--finale-stagger) + var(--dc-dur-beat)) infinite;
	}

	:global(.dcg-hud-cell[data-hud-state='critical']::before) {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: var(--dc-danger);
		opacity: 0.14;
		animation: hud-critical-tint calc(var(--dcg-dur-ambient) * 0.2) ease-in-out infinite;
	}

	:global(.dcg-hud-cell[data-hud-state='critical'] .dcg-hud-cell__fill) {
		animation: hud-critical-bar calc(var(--dcg-dur-ambient) * 0.2) ease-in-out infinite;
	}

	@keyframes hud-pulse {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(var(--pulse-scale));
		}
	}

	@keyframes hud-critical-tint {
		0%,
		100% {
			opacity: 0.14;
		}
		50% {
			opacity: 0.07;
		}
	}

	@keyframes hud-critical-bar {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.55;
		}
	}

	/* Reduced motion: no movement. Damage and the unlock show as a plain highlight for the beat */
	@media (prefers-reduced-motion: reduce) {
		:global(.dcg-hud-cell[data-hud-fx='hit'] .dcg-hud-cell__readout),
		:global(.dcg-hud-cell[data-hud-fx='unlock'] .dcg-hud-cell__readout),
		:global(.dcg-hud-cell[data-hud-fx='unlock']::before),
		:global(.dcg-hud-cell[data-hud-fx='gained'] .dcg-hud-cell__lit),
		.skull.lit,
		.skull.lit.igniting,
		.skull.dimming,
		.skull.finale.lit,
		:global(.dcg-hud-cell[data-hud-state='critical'] .dcg-hud-cell__fill),
		.pip.lit.igniting,
		.mod.on.igniting {
			animation: none;
		}

		:global(.dcg-hud-cell[data-hud-fx='hit']::after) {
			animation: none;
			opacity: 0.3;
		}

		:global(.dcg-hud-cell[data-hud-state='critical']::before) {
			animation: none;
			opacity: 0.1;
		}

		:global(.dcg-hud-cell[data-hud-fx='unlock']::after) {
			animation: none;
			opacity: 0.25;
		}
	}

	/* A mark that is off shows as a mark, not as colour alone: the lit ones are solid, the
	   unlit ones faint; forced colours drop the fade and the skull art */
	@media (forced-colors: active) {
		.skull {
			display: none;
		}

		.pip,
		.pip.hearts,
		.pip.diamonds,
		.mod,
		.mod.lucid.on,
		.mod.surreal.on {
			opacity: 1;
			color: CanvasText;
			filter: none;
		}

		/* The feedback is colour and movement: a Canvas wash would dim the digits */
		:global(.dcg-hud-cell[data-hud-fx]::before),
		:global(.dcg-hud-cell[data-hud-fx]::after),
		:global(.dcg-hud-cell[data-hud-state='critical']::before) {
			display: none;
		}

		:global(.dcg-hud-cell[data-hud-state='critical'] .dcg-hud-cell__fill) {
			animation: none;
		}

		.pip:not(.lit),
		.mod:not(.on) {
			opacity: 0.4;
		}
	}
</style>
