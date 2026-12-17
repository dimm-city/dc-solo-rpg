# Dimm City Solo RPG

Play it online at [dimm.city/solo](https://dimm.city/solo). It is part of [Dimm City RPG](https://dimm.city), a Creaturepunk tabletop roleplaying game.

Welcome to the Dimm City Solo RPG project! This project provides a highly interactive and immersive web component that allows users to play Dimm City Solo RPG games in their browser. The Dimm City RPG is a variation of the Wretched and Alone game system. More information about the original game see the [License Attribution](#license-attribution) below.

## Overview

The Dimm City Solo RPG is a narrative-driven, solo role-playing game that takes players on a thrilling adventure that changes each time they play. The game uses a **D20 system** with tactical depth, featuring Stability checks, Lucid/Surreal states (advantage/disadvantage), and a progressive Salvation mechanic for victory. The game is designed to be played alone, with the game system guiding the player through the story, presenting challenges, and shaping the narrative based on the cards that are drawn and the roll of the dice.

Our Svelte based web component encapsulates the entire game, providing a rich, interactive UI that guides the player through the game, handles game logic, and maintains game state. This component can be easily integrated into any website, providing a seamless gaming experience for users.

The web component is also highly configurable, allowing for customization of game rules, narrative content, and visual appearance. This makes it a versatile tool for creating unique RPG experiences for each site, game, and player.

### D20 Mechanics

- **Stability**: 20 points (your life). Odd-ranked cards trigger a Stability check; the d20 roll sets the loss (1 = -3, 2-5 = -2, 6-10 = -1, 11-19 = 0, 20 = no loss and +1 Stability).
- **Tokens**: Start with 10. Remove all to win through Salvation checks.
- **Aces Revealed**: Collect Aces to improve Salvation success rate (20% → 35% → 50% → 100%).
- **Lucid State**: Natural 20 grants advantage on next roll.
- **Surreal State**: Natural 1 imposes disadvantage on next roll.
- **Graduated Token Changes**: Critical successes (-2), successes (-1), failures (+1), critical failures (+2).

For complete mechanics documentation, see [D20 Mechanics Guide](./docs/d20-mechanics-guide.md).

## Key Features

- **Solo RPG**: Designed for immersive, single-player RPG experiences.
- **Configurable**: Allows for extensive customization of game rules, narrative content, and visual appearance.
- **Selectable Dice Themes**: Designed for immersive, single-player RPG experiences.
- **Svelte-based**: Utilizes the power of Svelte for efficient, high-performance web components.

## Easy Game Creation

A game is a single markdown file (`.game.md`). The three steps to create one are:

1. Copy the [game template](./docs/game-template.game.md).
1. Fill in the frontmatter (title, subtitle, win and lose messages) and the introduction.
1. Write the story text for each card type (Primary Success, Failure Counter, Narrative, Challenge and Event). The system assigns the cards to the 52-card deck for you.

Read the full guides here: [Game config format](./docs/game-config.md) and [Type-based format guide](./docs/simplified-type-based-format.md)

## Demo

Play it on [dimm.city/solo](https://dimm.city/solo) to see the game in action.

## Requirements

- **Node.js**: Version 22.19 or later (or 24 or later) is required
- **npm**: Version 10 or higher (comes with Node.js 22+)

> **Note**: If you're using [nvm](https://github.com/nvm-sh/nvm), simply run `nvm use` in the project directory to switch to the correct Node version.

## Developing

If you would like to run this project locally and make modifications to it, you can follow these steps to get started.

Once you've cloned this project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

Everything inside `src/lib` is part of your library, everything inside `src/routes` can be used as a showcase or preview app.

To create a production version of your showcase app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://kit.svelte.dev/docs/adapters) for your target environment.

## Embedding the App in Another Site

The package holds the whole app (the home screen, the play page, the dice and the global stylesheet), not only the game components, so another SvelteKit site can mount it under a path of its own, such as `/solo`. The standalone app in this repository is built from the same components: its routes only wrap them.

Install the package (it needs Node.js 22.19 or later, `svelte` 5.57.1 or later and `@sveltejs/kit` 3, and it brings `onnxruntime-web` at exactly 1.23.2, the version whose WebAssembly files the on-device voice loads from jsDelivr), then add four route files. Install it from npm: `npm install @dimm-city/dc-solo-rpg`. The home screen needs the browser (saved games and settings live there), so server-side rendering is turned off for these routes.

```js
// src/routes/solo/+layout.js
export const ssr = false;
```

```svelte
<!-- src/routes/solo/+layout.svelte -->
<script>
	import { AppShell, configureSoloRpg } from '@dimm-city/dc-solo-rpg';

	let { children } = $props();

	// The path these routes are served at: every link inside the app goes through it
	configureSoloRpg({ basePath: '/solo' });
</script>

<AppShell>
	{@render children()}
</AppShell>
```

```svelte
<!-- src/routes/solo/+page.svelte -->
<script>
	import { HomePage } from '@dimm-city/dc-solo-rpg';
</script>

<HomePage />
```

```svelte
<!-- src/routes/solo/game/custom/[slug]/+page.svelte -->
<script>
	import { page } from '$app/state';
	import { CustomGamePage } from '@dimm-city/dc-solo-rpg';
</script>

<CustomGamePage slug={page.params.slug} />
```

| Export                           | Props                                                    | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configureSoloRpg({ basePath })` |                                                          | Sets the path the app is mounted at (`''`, the site root, by default). Call it once, before anything renders.                                                                                                                                                                                                                                                                                                                                                                 |
| `AppShell`                       | `children`                                               | Imports the global stylesheet and renders the motion tokens, the page's scroller (`<main>`), the dice container and the page transitions around the page.                                                                                                                                                                                                                                                                                                                     |
| `HomePage`                       | `games` (`[]`), `signedIn` (`false`), `onsignout`, `bar` | The home screen. `games` lists the site's built-in games (`{ slug, title, subtitle }`), which play at `/game/[slug]` under the path the app is mounted at (`/solo/game/[slug]`, so `src/routes/solo/game/[slug]/+page.svelte`), a route the site provides itself. With no games to list (none built in, none uploaded, none from a GitHub source yet) it says that it is looking for games, or why it found none. `bar` is a snippet for a bar of the site's own (see below). |
| `CustomGamePage`                 | `slug`, `player` (`{ name }`)                            | Plays an uploaded game, or one from a GitHub source, full screen. Without a `player` (left out, `null`, or a blank name) the player is `Guest`. A continued game takes the name of the `player` passed now; a guest leaves the name its save was started under.                                                                                                                                                                                                               |
| `GamePage`                       | `game`, `player` (`{ name }`)                            | Plays one of the host's own games, full screen, at `game/[slug]` under the mount path (where `HomePage` opens its `games`). The host reads the game's file itself, so it decides who gets it, and passes `gameConfigOf(parseGameFile(text), slug)` as `game`.                                                                                                                                                                                                                 |

What the site provides:

- **The dice assets at `/dice/`.** Copy the `sounds` and `textures` folders from `node_modules/@3d-dice/dice-box-threejs/public` into the site's `static/dice`. The app asks for them through SvelteKit's `asset()`, so a site with a `paths.base` (or `paths.assets`) of its own needs nothing more. Everything else the app shows (fonts, the logo, the dice theme previews) is bundled with the package.
- **The signed-in person, if there is one.** The package never signs anyone in. `HomePage` offers "Sign out" when `signedIn` is true and calls `onsignout`; `CustomGamePage` takes the player's name in `player`.
- **A document of its own for the app.** `AppShell` imports the app's global stylesheet (also exported as `@dimm-city/dc-solo-rpg/styles.css`). It styles `html`, `body`, `main`, headings and form controls, and it stops the page itself from scrolling: the app scrolls inside `AppShell`. So keep the site's own stylesheet out of these routes, and make every link between the site and the app a full page load (`data-sveltekit-reload`), because a stylesheet stays in the document after a client-side navigation.
- **A bar of its own, if it wants one.** A bar that leads back to the site is passed to `HomePage` as the `bar` snippet. It is rendered at the top of the games list, above the app's header, inside the app's page (so on a phone it has the page's 8px inset, as the header has), and it scrolls away with the list. The first-visit screens, the Story Library, story mode and a game fill the whole page and show no bar. Do not put anything of the site's own beside `HomePage` inside `AppShell`: those screens would lie over it, and the games list would scroll by its height.

  ```svelte
  <HomePage>
  	{#snippet bar()}
  		<a href="/" data-sveltekit-reload>Back to the site</a>
  	{/snippet}
  </HomePage>
  ```

## Checking a Game File on a Server

`@dimm-city/dc-solo-rpg/parser` is the game file parser on its own. It loads no Svelte component or stylesheet and needs no browser, so plain Node can import it: a server can check a `.game.md` file that somebody uploads before it stores it.

```js
import { introductionLinks, parseGameFile, ValidationError } from '@dimm-city/dc-solo-rpg/parser';

try {
	const game = parseGameFile(text); // the file's text
	console.log(game.deck.length); // 52
	console.log(game.deck.filter((card) => card.image).map((card) => card.image.src));
	console.log(introductionLinks(game)); // [{ element: 'img', attribute: 'src', value: 'art/x.jpg' }]
} catch (error) {
	if (!(error instanceof ValidationError)) throw error;
	console.log(error.errors); // what is wrong with the file, as a list of messages
}
```

Without a `baseUrl`, `card.image.src` is the path or web address as the author wrote it. `card.image` is `null` for a card without a picture. Only a picture on a line of its own in a card counts: one inside a paragraph stays in the story, which shows it as text.

The introduction is different: the game shows its Markdown and HTML, pictures included. `introductionLinks` lists every address in it (`src`, `srcset`, `href`, `poster` and so on, and any CSS, which can hold one), so check these as well as the cards' pictures. A `value` is as the author wrote it, and a `srcset` or CSS value can hold more than one address.

The entry also exports `gameConfigOf`, which makes the `game` that `GamePage` plays.

## Authentication Setup

> **Sign-in is currently turned off** (`REQUIRE_SIGN_IN = false` in `src/hooks.server.js`), so anyone can play without an account and no OAuth settings are needed.
> To require Google sign-in, complete the steps below and set it to `true`.

This application can require Google OAuth authentication for users to access games. Follow these steps to set up authentication:

### 1. Create Google OAuth Credentials

1. Go to the [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select an existing one
3. Enable the Google+ API (or Google People API)
4. Go to "Credentials" and click "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure the OAuth consent screen if you haven't already
6. Choose "Web application" as the application type
7. Add authorized redirect URIs:
   - For development: `http://localhost:5173/auth/callback/google`
   - For production: `https://your-production-domain.com/auth/callback/google`
8. Click "Create" and copy the Client ID and Client Secret

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:

   ```env
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   AUTH_SECRET=generate_random_secret_here
   ```

3. Generate a secure random secret for `AUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

### 3. Restart the Development Server

After setting up your `.env` file, restart the development server:

```bash
npm run dev
```

Now when you visit the app, you'll be prompted to sign in with Google before accessing any games.

### Production Deployment

When deploying to production:

1. Set the environment variables in your hosting platform's configuration
2. Update the authorized redirect URIs in Google Cloud Console to include your production domain
3. Ensure `AUTH_SECRET` is different from your development secret
4. Set `trustHost: true` is configured in `src/auth.js` (already done)

## Releasing

Set the new version in `package.json`, add it to `CHANGELOG.md` and merge to `main`. Then either
run the [Publish to npm](.github/workflows/publish.yml) workflow by hand on `main` ("Run
workflow"), which publishes that version and makes its tag (`v0.4.0`), or push the tag yourself.
The workflow checks, builds and publishes, using npm trusted publishing: no npm login or token.

## Contributing

We will happily except feedback and pull requests are always welcome as well!

## License Attribution

This work is based on The Wretched (found at http://loottheroom.itch.io/wretched), product of Chris Bissette and Loot The Room, and licensed for our use under the Creative Commons Attribution 3.0 Unported license (http://creativecommons.org/licenses/by/3.0/).

### Please note

If you use the Dimm City RPG in your project, you will need to include attributions as well. It is important to us that we support other developers, artists, and creators. Please see our [LICENSE](LICENSE) file for more information about providing proper attribution. Thank you for supporting the OSS and gaming communities!
