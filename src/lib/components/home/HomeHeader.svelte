<script>
	/**
	 * HomeHeader - brand plus the home screen's actions.
	 *
	 * 900px and up: Story Library, Settings and Guide inline with text labels, and a "More" menu
	 * for the rest. Below 900px: one menu button ("Menu") holding every action. Each feature has
	 * one name everywhere: Story Library, Game Guide, Dice theme.
	 */
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { ANIMATION_DURATION } from '../../constants/animations.js';
	import logo from '../../assets/d20-150.png';

	let {
		uploading = false,
		signedIn = false,
		onupload,
		onstories,
		onsettings,
		ondice,
		onabout,
		onhelp,
		onsignout
	} = $props();

	let menuOpen = $state(false);
	let headerEl = $state();
	/** The control that opened the menu, so focus can go back to it */
	let opener = null;

	const MENU_ID = 'home-menu';
	const menuFade = () => ({
		duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
			? 0
			: ANIMATION_DURATION.FAST
	});

	function toggleMenu(event) {
		opener = event.currentTarget;
		menuOpen = !menuOpen;
	}

	function closeMenu({ restoreFocus = false } = {}) {
		if (!menuOpen) return;
		menuOpen = false;
		if (restoreFocus) opener?.focus();
	}

	/** Run a menu or header action, closing the menu first; focus goes back to Menu/More, so a
	 *  dialog, the file picker or a toast the action opens returns it there */
	const act = (handler) => (event) => {
		closeMenu({ restoreFocus: true });
		handler?.(event);
	};

	onMount(() => {
		const onPointerDown = (event) => {
			if (menuOpen && headerEl && !headerEl.contains(event.target)) closeMenu();
		};
		const onKeydown = (event) => {
			if (event.key === 'Escape' && menuOpen) {
				event.stopPropagation();
				closeMenu({ restoreFocus: true });
			}
		};
		document.addEventListener('pointerdown', onPointerDown);
		document.addEventListener('keydown', onKeydown, true);
		return () => {
			document.removeEventListener('pointerdown', onPointerDown);
			document.removeEventListener('keydown', onKeydown, true);
		};
	});
</script>

{#snippet icon(name, size = 20)}
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		{#if name === 'upload'}
			<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
			<polyline points="17 8 12 3 7 8"></polyline>
			<line x1="12" x2="12" y1="3" y2="15"></line>
		{:else if name === 'stories'}
			<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
			<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
		{:else if name === 'settings'}
			<path
				d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
			/>
			<circle cx="12" cy="12" r="3" />
		{:else if name === 'dice'}
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<circle cx="8.5" cy="8.5" r="1.5" />
			<circle cx="15.5" cy="15.5" r="1.5" />
		{:else if name === 'about'}
			<circle cx="12" cy="12" r="10"></circle>
			<path d="M12 16v-4"></path>
			<path d="M12 8h.01"></path>
		{:else if name === 'help'}
			<circle cx="12" cy="12" r="10"></circle>
			<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
			<path d="M12 17h.01"></path>
		{:else if name === 'signout'}
			<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
			<polyline points="16 17 21 12 16 7"></polyline>
			<line x1="21" y1="12" x2="9" y2="12"></line>
		{:else if name === 'chevron'}
			<path d="m6 9 6 6 6-6" />
		{:else if name === 'menu'}
			<line x1="3" y1="12" x2="21" y2="12"></line>
			<line x1="3" y1="6" x2="21" y2="6"></line>
			<line x1="3" y1="18" x2="21" y2="18"></line>
		{:else if name === 'close'}
			<line x1="18" y1="6" x2="6" y2="18"></line>
			<line x1="6" y1="6" x2="18" y2="18"></line>
		{/if}
	</svg>
{/snippet}

<header class="page-header" bind:this={headerEl}>
	<div class="header-logo">
		<img src={logo} alt="Dream Console logo" class="logo-dice" width="56" height="56" />
		<div class="brand">
			<span class="version-text">Dream Console</span>
			<span class="maker">Dimm City</span>
		</div>
	</div>

	<nav class="header-nav" aria-label="Main">
		<div class="header-buttons">
			<button data-dc-focus class="header-button library-button" onclick={act(onstories)}>
				{@render icon('stories', 18)}<span>Story Library</span>
			</button>
			<button data-dc-focus class="header-button settings-button" onclick={act(onsettings)}>
				{@render icon('settings', 18)}<span>Settings</span>
			</button>
			<button
				data-dc-focus
				class="header-button help-button"
				onclick={act(onhelp)}
				aria-label="Game Guide"
			>
				{@render icon('help', 18)}<span>Guide</span>
			</button>
			<button
				data-dc-focus
				class="header-button more-button"
				onclick={toggleMenu}
				aria-expanded={menuOpen}
				aria-controls={MENU_ID}
			>
				<span>More</span>{@render icon('chevron', 16)}
			</button>
		</div>

		<button
			data-dc-focus
			class="hamburger-button"
			onclick={toggleMenu}
			aria-label="Menu"
			aria-expanded={menuOpen}
			aria-controls={MENU_ID}
		>
			{@render icon(menuOpen ? 'close' : 'menu', 28)}
		</button>
	</nav>

	{#if menuOpen}
		<div id={MENU_ID} class="mobile-menu" transition:fade={menuFade()}>
			<button data-dc-focus class="mobile-menu-item" onclick={act(onupload)} disabled={uploading}>
				{@render icon('upload')}<span>Upload game</span>
			</button>
			<button data-dc-focus class="mobile-menu-item inline-on-desktop" onclick={act(onstories)}>
				{@render icon('stories')}<span>Story Library</span>
			</button>
			<button data-dc-focus class="mobile-menu-item inline-on-desktop" onclick={act(onsettings)}>
				{@render icon('settings')}<span>Settings</span>
			</button>
			<button data-dc-focus class="mobile-menu-item" onclick={act(ondice)}>
				{@render icon('dice')}<span>Dice theme</span>
			</button>
			<button data-dc-focus class="mobile-menu-item" onclick={act(onabout)}>
				{@render icon('about')}<span>About</span>
			</button>
			<button data-dc-focus class="mobile-menu-item inline-on-desktop" onclick={act(onhelp)}>
				{@render icon('help')}<span>Game Guide</span>
			</button>
			{#if signedIn}
				<button data-dc-focus class="mobile-menu-item signout-menu-item" onclick={act(onsignout)}>
					{@render icon('signout')}<span>Sign out</span>
				</button>
			{/if}
		</div>
	{/if}
</header>

<style>
	.page-header {
		position: sticky;
		top: 0;
		z-index: 100;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--dc-space-md);
		/* Clear of the notch and rounded corners in landscape (viewport-fit=cover; visual-layout-s-14) */
		padding: var(--dc-space-sm)
			max(clamp(var(--dc-space-md), 3vw, var(--dc-space-xl)), env(safe-area-inset-right, 0px))
			var(--dc-space-sm)
			max(clamp(var(--dc-space-md), 3vw, var(--dc-space-xl)), env(safe-area-inset-left, 0px));
		background: color-mix(in srgb, var(--dc-surface-page) 55%, transparent);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
		border-bottom: 1px solid color-mix(in srgb, var(--dc-link) 12%, transparent);
	}

	.header-logo {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		min-width: 0;
	}

	.logo-dice {
		width: 48px;
		height: 48px;
	}

	.brand {
		display: flex;
		flex-direction: column;
		line-height: 1.15;
	}

	.version-text {
		font-family: var(--dc-font-body);
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--dc-accent);
	}

	/* The maker line: 12px, and light enough to hold 4.5:1 even over the logo's glow */
	.maker {
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
		color: var(--dc-text-body);
	}

	.header-nav {
		display: flex;
		align-items: center;
	}

	/* Inline, labelled actions: 900px and up */
	/* 8px apart: a focused button's marks (5px out) keep 3px from the next button */
	.header-buttons {
		display: none;
		align-items: center;
		gap: calc(var(--dc-focus-room) + 3px);
	}

	.header-button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 14px;
		background: none;
		/* Transparent at rest, so it sets no host edge: the marks stand 3px off the box, not 1px
		   further out to clear a border nobody sees */
		border: 1px solid transparent;
		border-radius: 4px;
		color: var(--dc-text-body);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
		cursor: pointer;
		transition:
			color var(--dc-dur-state) ease-out,
			border-color var(--dc-dur-state) ease-out,
			background-color var(--dc-dur-state) ease-out;
	}

	.header-button svg {
		color: var(--dc-link);
	}

	.header-button:hover,
	.header-button[aria-expanded='true'] {
		color: var(--dc-text-strong);
		border-color: color-mix(in srgb, var(--dc-link) 40%, transparent);
		background: color-mix(in srgb, var(--dc-link) 8%, transparent);
	}

	.hamburger-button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 48px;
		padding: 0;
		background: none;
		border: none;
		border-radius: 50%;
		color: var(--dc-accent);
		cursor: pointer;
		transition: transform var(--dc-dur-state) var(--dc-ease-enter);
	}

	.hamburger-button:hover {
		color: var(--dc-link);
		transform: scale(1.1);
	}

	.mobile-menu {
		position: absolute;
		top: calc(100% + 4px);
		right: max(clamp(var(--dc-space-md), 3vw, var(--dc-space-xl)), env(safe-area-inset-right, 0px));
		z-index: 1001;
		min-width: 220px;
		/* 8px: the items' marks (5px out) keep 3px from the panel's border */
		padding: calc(var(--dc-focus-room) + 3px);
		background: color-mix(in srgb, var(--dcg-dialog-surface) 97%, transparent);
		border: 1px solid color-mix(in srgb, var(--dc-link) 50%, transparent);
		border-radius: 6px;
		box-shadow: var(--dcg-dialog-shadow);
	}

	.mobile-menu-item {
		display: flex;
		align-items: center;
		gap: var(--dc-space-md);
		width: 100%;
		min-height: 48px;
		padding: 0 var(--dc-space-md);
		background: transparent;
		border: none;
		border-radius: 4px;
		color: var(--dc-text-body);
		font: var(--dc-type-label);
		font-size: 0.875rem;
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
		text-align: left;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.mobile-menu-item svg {
		flex-shrink: 0;
		color: var(--dc-link);
	}

	.mobile-menu-item:hover:not(:disabled) {
		background: color-mix(in srgb, var(--dc-link) 10%, transparent);
		color: var(--dc-text-strong);
	}

	.mobile-menu-item:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.signout-menu-item svg {
		color: var(--dc-link);
	}

	@media (min-width: 900px) {
		.header-buttons {
			display: flex;
		}

		.hamburger-button {
			display: none;
		}

		/* Stories, Settings and Help are already in the header row */
		.mobile-menu-item.inline-on-desktop {
			display: none;
		}
	}

	@media (max-width: 480px) {
		.logo-dice {
			width: 40px;
			height: 40px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.header-button,
		.hamburger-button,
		.mobile-menu-item {
			transition: none;
		}

		.hamburger-button:hover {
			transform: none;
		}
	}
</style>
