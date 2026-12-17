// The game file parser on its own (`@dimm-city/dc-solo-rpg/parser`), for a server: nothing this
// file reaches may import Svelte, a component, a stylesheet or a package (parser.test.js).
export { parseGameFile, ValidationError } from './parsers/markdownParser.js';
export { gameConfigOf } from './stores/gameConfig.js';
