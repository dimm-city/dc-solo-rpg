/**
 * The dice theme previews (a small render of a d20 per theme, made once with the app's own
 * dice-box), by theme key. Each file is imported by name so that it ships with the package and
 * the bundler serves it. Not import.meta.glob: a host's dev server pre-bundles Svelte
 * libraries, and a glob inside a pre-bundled file finds nothing.
 */
import astralsea from '../assets/dice-previews/astralsea.webp';
import black from '../assets/dice-previews/black.webp';
import bloodmoon from '../assets/dice-previews/bloodmoon.webp';
import bronze from '../assets/dice-previews/bronze.webp';
import white from '../assets/dice-previews/default.webp';
import dragons from '../assets/dice-previews/dragons.webp';
import earth from '../assets/dice-previews/earth.webp';
import fire from '../assets/dice-previews/fire.webp';
import glitterparty from '../assets/dice-previews/glitterparty.webp';
import ice from '../assets/dice-previews/ice.webp';
import pinkdreams from '../assets/dice-previews/pinkdreams.webp';
import poison from '../assets/dice-previews/poison.webp';
import radiant from '../assets/dice-previews/radiant.webp';
import rainbow from '../assets/dice-previews/rainbow.webp';
import starynight from '../assets/dice-previews/starynight.webp';
import tigerking from '../assets/dice-previews/tigerking.webp';
import water from '../assets/dice-previews/water.webp';

/** @type {Record<string, string>} theme key to the preview's URL */
export const dicePreviews = {
	astralsea,
	black,
	bloodmoon,
	bronze,
	default: white,
	dragons,
	earth,
	fire,
	glitterparty,
	ice,
	pinkdreams,
	poison,
	radiant,
	rainbow,
	starynight,
	tigerking,
	water
};
