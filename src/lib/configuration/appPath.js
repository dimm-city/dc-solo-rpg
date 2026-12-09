/**
 * Where the app is mounted. Standalone that is the site root. A host that mounts the app under
 * a path says so once, before it renders anything:
 *
 *   configureSoloRpg({ basePath: '/solo' });
 *
 * The path is fixed per deployment and holds nothing per user, so it is a module variable
 * rather than Svelte context: stores and plain modules can read it as well as components.
 */

let basePath = '';

/**
 * @param {{ basePath?: string }} [config] - the path the app is mounted at: '' (the default)
 *   for the site root, or a path such as '/solo'
 */
export function configureSoloRpg({ basePath: path = '' } = {}) {
	const trimmed = path.replace(/\/+$/, '');
	basePath = trimmed && !trimmed.startsWith('/') ? `/${trimmed}` : trimmed;
}

/**
 * One of the app's own paths ('/', '/game/custom/[slug]') as a path of the site it is mounted
 * in. Every link and navigation inside the package goes through it, and then through
 * SvelteKit's resolve(), which adds the site's own base path and fills in the parameters:
 *
 *   goto(resolve(appPath('/game/custom/[slug]'), { slug }));
 *
 * @param {string} [path] - a path inside the app, starting with '/'
 * @returns {string}
 */
export function appPath(path = '/') {
	// The app's home is the mount path itself: '/solo', not '/solo/'
	return basePath && path === '/' ? basePath : basePath + path;
}
