import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';

const LIB = `${pathToFileURL(join(process.cwd(), 'src/lib'))}/`;
const GAME = join(process.cwd(), 'static/games/ghost-in-the-machine.game.md');

/**
 * Run code in plain Node, as a server does: no Vite, no Svelte compiler, no jsdom. `solo` is the
 * entry, `game` the built-in game's text and `loaded` the URL of every module the entry loads.
 * @param {string} code - It sets `answer`
 * @returns {any} `answer`, through JSON
 */
function inNode(code) {
	const program = `
		import { readFileSync } from 'node:fs';
		import { registerHooks } from 'node:module';
		const loaded = [];
		registerHooks({
			load(url, context, nextLoad) {
				loaded.push(url);
				return nextLoad(url, context);
			}
		});
		const solo = await import(${JSON.stringify(`${LIB}parser.js`)});
		const game = readFileSync(${JSON.stringify(GAME)}, 'utf-8');
		let answer;
		${code}
		console.log(JSON.stringify(answer));
	`;
	return JSON.parse(
		execFileSync(process.execPath, ['--input-type=module', '-e', program], { encoding: 'utf-8' })
	);
}

// The website's server checks an uploaded game with this entry. Every release keeps it.
describe('the parser entry, for a server', () => {
	it('is in the package as ./parser, for any runtime', () => {
		expect(pkg.exports['./parser']).toEqual({
			types: './dist/parser.d.ts',
			default: './dist/parser.js'
		});
	});

	it('exports parseGameFile, ValidationError and gameConfigOf', () => {
		expect(inNode('answer = Object.keys(solo).sort()')).toEqual([
			'ValidationError',
			'gameConfigOf',
			'parseGameFile'
		]);
	});

	it('loads only plain JavaScript files of its own, and no browser global', () => {
		const loaded = inNode('answer = loaded');
		expect(loaded).toContain(`${LIB}parsers/markdownParser.js`);
		for (const url of loaded) {
			// No package (Svelte is one), no component, no stylesheet, no rune file
			expect(url.startsWith(LIB), url).toBe(true);
			expect(url).toMatch(/(?<!\.svelte)\.js$/);
			const unknown = new Linter().verify(readFileSync(new URL(url), 'utf-8'), {
				languageOptions: { globals: { console: 'readonly', process: 'readonly', URL: 'readonly' } },
				rules: { 'no-undef': 'error' }
			});
			expect(unknown, url).toEqual([]);
		}
	});

	it('answers the full deck, with each picture as the author wrote it', () => {
		const { deck, config } = inNode(`
			const parsed = solo.parseGameFile(game);
			answer = { deck: parsed.deck, config: solo.gameConfigOf(parsed, 'ghost') };
		`);
		expect(deck).toHaveLength(52);
		expect(config.deck).toEqual(deck);

		const written = [...readFileSync(GAME, 'utf-8').matchAll(/^!\[.*\]\(([^\s)]+)/gm)].map(
			([, src]) => src
		);
		expect(written).toHaveLength(8);
		expect(
			deck
				.filter((c) => c.image)
				.map((c) => c.image.src)
				.sort()
		).toEqual(written.sort());
	});

	it('throws a ValidationError that lists every wrong count', () => {
		const { known, errors } = inNode(`
			try {
				solo.parseGameFile(
					game.replace('### Primary Success', '### Event').replace('### Failure Counter', '### Event')
				);
			} catch (error) {
				answer = { known: error instanceof solo.ValidationError, errors: error.errors };
			}
		`);
		expect(known).toBe(true);
		expect(errors).toEqual([
			'Expected exactly 1 Primary Success card, found 0',
			'Expected exactly 4 Failure Counter cards, found 3',
			'Expected exactly 28 Event cards, found 30'
		]);
	});
});
