import { marked } from 'marked';
import { parseFragment } from 'parse5';
import { gameConfigOf } from '../stores/gameConfig.js';
import { ValidationError } from './markdownParser.js';

/** The attributes that hold an address, or CSS that can hold one */
const LINK_ATTRIBUTES = new Set([
	'src',
	'srcset',
	'href',
	'xlink:href',
	'poster',
	'background',
	'data',
	'action',
	'formaction',
	'cite',
	'style'
]);

/**
 * Every link, picture, recording and other address in a game's introduction. The introduction is
 * made into HTML as the game screen makes it, then read as a browser reads it, so an address
 * written in HTML is found as one in Markdown is. Card pictures are not here: they are each
 * card's `image`, and nothing else in a card is shown as HTML.
 *
 * It lists what the HTML holds, before the game screen removes unsafe parts (an `iframe`, say).
 * @param {ReturnType<typeof import('./markdownParser.js').parseGameFile>} game - What
 *   `parseGameFile` answers
 * @returns {{ element: string, attribute: string | null, value: string }[]} In document order.
 *   `value` is as written: one address, a `srcset` list, or CSS (a `style` attribute, or a
 *   `style` element's text, whose `attribute` is null)
 * @throws {ValidationError} If the introduction is nested too deeply to be made into HTML
 */
export function introductionLinks(game) {
	let html;
	try {
		html = marked(gameConfigOf(game, '').introduction);
	} catch {
		throw new ValidationError('The introduction cannot be read: it is nested too deeply');
	}

	const links = [];
	// Scripting off, as in the sanitizer's own parser: what is in a noscript is read too
	const nodes = [parseFragment(html, { scriptingEnabled: false })];
	// A list, not recursion: a file can nest elements deeper than the call stack
	while (nodes.length > 0) {
		const node = nodes.pop();
		for (const { prefix, name, value } of node.attrs ?? []) {
			const attribute = prefix ? `${prefix}:${name}` : name;
			// SVG takes CSS in attributes such as fill; a backslash can hide url( from this check
			if (LINK_ATTRIBUTES.has(attribute) || /url\(|\\/i.test(value)) {
				links.push({ element: node.tagName, attribute, value });
			}
		}
		if (node.tagName === 'style') {
			const value = node.childNodes.map((child) => child.value ?? '').join('');
			links.push({ element: 'style', attribute: null, value });
		}
		const children = (node.content ?? node).childNodes ?? [];
		for (let i = children.length - 1; i >= 0; i--) nodes.push(children[i]);
	}
	return links;
}
