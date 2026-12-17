/**
 * The config `Game` plays, made from a parsed game file. One function for every game: a built-in
 * one, a host site's own (`GamePage`), and an uploaded or GitHub one (`convertToGameConfig`, which
 * adds what marks a game stored in this browser).
 * @param {object} parsed - What `parseGameFile` answers
 * @param {string} slug - Game slug
 * @returns {object} Game configuration
 */
export function gameConfigOf(parsed, slug) {
	return {
		slug,
		title: parsed.title,
		subtitle: parsed.subtitle,
		labels: {
			successCheckWin: parsed['win-message'],
			failureCheckLoss: parsed['lose-message'],
			failureCounterLoss: parsed['lose-message']
		},
		options: parsed.options,
		deck: parsed.deck,
		introduction: parsed.introduction
			.map((section) => `## ${section.heading}\n\n${section.content}`)
			.join('\n\n'),
		loaded: true,
		metadata: parsed.metadata
	};
}
