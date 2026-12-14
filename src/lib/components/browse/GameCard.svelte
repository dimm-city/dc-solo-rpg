<!--
 * GameCard - One finished run in the Story Library (an <li> of the library's list)
 *
 * Title, how it ended in the Guide's verbs ("Escaped", "Taken by the fourth King", "Fell when
 * Stability reached 0"), rounds and date. The whole card opens the story; Delete lives in an
 * overflow menu, away from that tap, and asks for confirmation (the parent owns the
 * confirmation dialog). Drawn by the library's GameCard (the entry).
 *
 * @component
 * @example
 * <GameCard {game} {index} onSelect={viewGame} onDelete={askToDelete} {formatDate} />
 -->

<script>
	import { GameCard } from '@dimm-city/ui/game';
	import { getStoryOutcome, formatRounds } from '#lib/utils/storyOutcome.js';

	let {
		game = null,
		index = 0,
		onSelect = () => {},
		onDelete = () => {},
		formatDate = (d) => d
	} = $props();

	let outcome = $derived(getStoryOutcome(game));
	let title = $derived(game.gameTitle || 'Untitled game');
</script>

{#snippet escaped()}
	<svg viewBox="0 0 24 24">
		<path d="M14 4h5v16h-5" />
		<path d="M3 12h11" />
		<path d="M10 8l4 4-4 4" />
	</svg>
{/snippet}
{#snippet kings()}
	<svg viewBox="0 0 24 24">
		<path d="M4 18h16" />
		<path d="M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z" />
	</svg>
{/snippet}
{#snippet stability()}
	<svg viewBox="0 0 24 24">
		<path d="M2 12h5l2-5 3 10 2-5h8" />
	</svg>
{/snippet}

<GameCard
	variant="entry"
	{title}
	{index}
	status={outcome.label}
	tone={outcome.won ? 'accent' : 'danger'}
	detail="{formatRounds(game.roundsSurvived)} · {formatDate(game.lastPlayed || game.savedAt)}"
	actionLabel="Read story"
	icon={outcome.kind === 'escaped' ? escaped : outcome.kind === 'kings' ? kings : stability}
	menu={[{ label: 'Delete story…', danger: true, onselect: () => onDelete(game) }]}
	onopen={() => onSelect(game)}
	data-outcome={outcome.kind}
	data-testid="story-card"
/>
