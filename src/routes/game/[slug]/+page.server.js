import { error } from '@sveltejs/kit';
import { logger } from '#lib/utils/logger.js';
import { parseGameFile, ValidationError } from '#lib/parsers/markdownParser.js';
import { gameConfigOf } from '#lib/stores/gameConfig.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, fetch, locals }) {
	const { slug } = params;

	const session = await locals.auth?.();

	try {
		const gameUrl = `/games/${slug}.game.md`;
		const gameResponse = await fetch(gameUrl);

		if (!gameResponse.ok) {
			throw error(404, `Game "${slug}" not found`);
		}

		const markdown = await gameResponse.text();
		// The file's URL, so a card image written as a relative path is fetched from beside it
		const parsed = parseGameFile(markdown, { baseUrl: gameUrl });

		// Convert to internal game config format
		const gameConfig = {
			...gameConfigOf(parsed, slug),
			stylesheet: '' // `/games/${slug}/game.css`, // Optional stylesheet
		};

		logger.info(`Successfully loaded "${slug}"`);

		return {
			slug,
			gameConfig,
			player: {
				name: session?.user?.name || session?.user?.email || 'Guest'
			}
		};
	} catch (err) {
		if (err instanceof ValidationError) {
			logger.error(`Validation error for "${slug}":`, err.errors);
			throw error(400, `Invalid game file: ${err.message}`);
		}
		logger.error(`Error loading game "${slug}":`, err);
		throw error(404, `Game "${slug}" not found`);
	}
}
