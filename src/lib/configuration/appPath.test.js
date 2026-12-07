import { describe, it, expect, afterEach } from 'vitest';
import { resolve } from '$app/paths';
import { configureSoloRpg, appPath } from './appPath.js';

describe('appPath', () => {
	afterEach(() => configureSoloRpg());

	it('leaves paths as they are when the app is at the site root (standalone)', () => {
		expect(appPath('/')).toBe('/');
		expect(appPath()).toBe('/');
		expect(appPath('/game/')).toBe('/game/');
		expect(appPath('/game/custom/[slug]')).toBe('/game/custom/[slug]');
	});

	it('puts every path under the configured base path', () => {
		configureSoloRpg({ basePath: '/solo' });
		expect(appPath('/game/')).toBe('/solo/game/');
		expect(appPath('/game/[slug]')).toBe('/solo/game/[slug]');
		expect(appPath('/game/custom/[slug]')).toBe('/solo/game/custom/[slug]');
	});

	it('gives the mount path itself as the home, with no trailing slash', () => {
		configureSoloRpg({ basePath: '/solo' });
		expect(appPath('/')).toBe('/solo');
		expect(appPath()).toBe('/solo');
		// "Read your story" links to the home with a query
		expect(`${appPath('/')}?story=latest`).toBe('/solo?story=latest');
	});

	it('accepts a base path written with a trailing slash or without the leading one', () => {
		configureSoloRpg({ basePath: '/solo/' });
		expect(appPath('/')).toBe('/solo');
		configureSoloRpg({ basePath: 'play/solo' });
		expect(appPath('/game/')).toBe('/play/solo/game/');
	});

	it('goes back to the site root when configured with no base path', () => {
		configureSoloRpg({ basePath: '/solo' });
		configureSoloRpg({ basePath: '' });
		expect(appPath('/')).toBe('/');
		configureSoloRpg({ basePath: '/solo' });
		configureSoloRpg({ basePath: '/' });
		expect(appPath('/game/')).toBe('/game/');
	});

	it("resolves through SvelteKit's resolve(), which fills in the route parameters", () => {
		configureSoloRpg({ basePath: '/solo' });
		expect(resolve(appPath('/'))).toBe('/solo');
		expect(resolve(appPath('/game/custom/[slug]'), { slug: 'night-archive' })).toBe(
			'/solo/game/custom/night-archive'
		);
		configureSoloRpg();
		expect(resolve(appPath('/game/[slug]'), { slug: 'ghost-in-the-machine' })).toBe(
			'/game/ghost-in-the-machine'
		);
	});
});
