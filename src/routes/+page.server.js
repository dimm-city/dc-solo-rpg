import { builtInGames } from './builtInGames.js';
import { signOut } from '../auth.js';

/** @type {import('./$types').PageServerLoad} */
export function load() {
	return { games: builtInGames };
}

/** "Sign out" on the home page posts here (see +page.svelte); afterwards the person is on /signin */
export const actions = { signout: signOut };
