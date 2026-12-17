// The game file parser on its own (`@dimm-city/dc-solo-rpg/parser`), for a server: nothing this
// file reaches may import Svelte, a component or a stylesheet, or need a browser (parser.test.js).
export { parseGameFile, ValidationError } from './parsers/markdownParser.js';
export { introductionLinks } from './parsers/introductionLinks.js';
export { gameConfigOf } from './stores/gameConfig.js';
