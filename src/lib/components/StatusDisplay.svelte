<script>
	/**
	 * StatusDisplay - The in-game header and the status HUD
	 *
	 * - PlayerInfoBar: player, game title, round and the header actions
	 * - StatusHUD: Stability, Kings, Aces, tokens, cards and the last roll in one row
	 *
	 * The header sits above the HUD, except on phones in portrait (up to 600px wide), where it
	 * docks at the bottom of the screen, under the step button (OWN-3): this block then lays
	 * itself out as two items of GameScreen's grid (display: contents), the HUD in its
	 * status-area row at the top and the header in its toolbar-area row at the bottom, with the
	 * header's frame mirrored so its bevels face the board. Landscape phones keep the header at
	 * the top (no reach problem there, and the action column is too narrow for it).
	 *
	 * The whole block fades in once with the table (GameScreen); nothing in it slides.
	 */

	import PlayerInfoBar from './status/PlayerInfoBar.svelte';
	import StatusHUD from './status/StatusHUD.svelte';

	let { onHelpClick, onExitClick, onSettingsClick = () => {} } = $props();
</script>

<div class="status-display-container">
	<div class="dock-toolbar" data-testid="game-toolbar">
		<PlayerInfoBar {onExitClick} {onHelpClick} {onSettingsClick} />
	</div>
	<div class="dock-hud">
		<StatusHUD />
	</div>
</div>

<style>
	.status-display-container {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-sm);
		overflow: visible;
	}

	/* The HUD's sizes follow this row's width in rem (StatusHUD), so they step down with large
	   text too */
	.dock-hud {
		container: hud / inline-size;
	}

	/* OWN-3: phones in portrait. The same query as GameScreen's .status-display-area. */
	@media (max-width: 600px) and (orientation: portrait) {
		.status-display-container {
			display: contents;
		}

		.dock-hud {
			grid-area: status-area;
			min-width: 0;
		}

		/* Pinned to the foot of the screen when the screen scrolls (large text), on a plate (while it scrolls) so
		   the HUD does not show through its gaps */
		.dock-toolbar {
			grid-area: toolbar-area;
			min-width: 0;
			position: sticky;
			/* Measured from the scroll box's padding edge, which is the screen's inset already */
			bottom: 0;
			z-index: 3;
		}

		:global(.scrolls) .dock-toolbar::before {
			content: '';
			position: absolute;
			inset: calc(-1 * var(--dc-space-sm)) calc(-1 * var(--dc-space-sm))
				calc(-1 * max(var(--dc-space-sm), var(--safe-bottom, 0px)));
			background: var(--dc-surface-page);
			z-index: -1;
		}

		/* The frame alone is mirrored: the 18px bevels on top, facing the board */
		.dock-toolbar :global(.bar-frame) {
			transform: scaleY(-1);
		}
	}
</style>
