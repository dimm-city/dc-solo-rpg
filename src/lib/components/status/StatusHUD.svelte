<script>
	/**
	 * StatusHUD - The game status in one row: Stability, Kings, Roll, Cards, Aces, Tokens.
	 *
	 * The library's Hud and HudCell draw it (the frame, the LED numbers, the tones, the mark and
	 * the hidden word for a tone). This file only works out each cell's value and tone from the
	 * game state, and gives the cells that count marks (skulls, suits, the roll modifiers) their
	 * own foot. The row stays mounted for the whole game, under the card and journal overlays.
	 *
	 * The tones (hudTiers.js): Stability is success (16 and up), warning (5-15) or danger (4 or
	 * less); Kings turn danger at 3.
	 *
	 * @component
	 */
	import { Hud, HudCell } from '@dimm-city/ui/game';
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

	/** The words after the label ("8 of 20, low"), from the full spoken line */
	const after = (spoken, label) => spoken.slice(label.length + 1);
</script>

{#snippet skulls()}
	{#each [0, 1, 2, 3] as i (i)}
		<img class="skull" class:lit={i < kings} src={skull} alt="" width="16" height="16" />
	{/each}
{/snippet}

{#snippet arrows()}
	{#each mods as mod (mod.kind)}
		<svg
			class="mod {mod.kind}"
			class:on={mod.on}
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

	/* A mark that is off shows as a mark, not as colour alone: the lit ones are solid, the
	   unlit ones faint; forced colours drop the fade and the skull art */
	@media (forced-colors: active) {
		.skull {
			display: none;
		}

		.pip,
		.mod {
			opacity: 1;
			color: CanvasText;
		}

		.pip:not(.lit),
		.mod:not(.on) {
			opacity: 0.4;
		}
	}
</style>
