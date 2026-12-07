import { Auth, isAuthAction, raw, skipCSRFCheck } from '@auth/core';
import Google from '@auth/core/providers/google';
import { redirect } from '@sveltejs/kit';
import * as env from '$app/env/private';

// Auth.js's SvelteKit package does not support SvelteKit 3, so the app calls @auth/core itself,
// the way that package did: Auth.js answers its own addresses (/auth/...), sign-in and sign-out are
// form actions, and locals.auth() reads the session.
const basePath = '/auth';

/** @type {import('@auth/core').AuthConfig} */
const config = {
	basePath,
	providers: [
		Google({
			clientId: env.GOOGLE_CLIENT_ID,
			clientSecret: env.GOOGLE_CLIENT_SECRET
		})
	],
	secret: env.AUTH_SECRET,
	trustHost: true,
	callbacks: {
		async session({ session, token }) {
			if (session?.user) {
				session.user.id = token.sub;
			}
			return session;
		}
	}
	// pages: {
	// 	signIn: '/signin'
	// }
};

/**
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @param {{ name: string, value: string, options?: object }[] | undefined} cookies
 */
function keepCookies(event, cookies) {
	for (const { name, value, options } of cookies ?? []) {
		event.cookies.set(name, value, { path: '/', ...options });
	}
}

/**
 * A request to one of Auth.js's addresses, with the visitor's cookies
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @param {string} action
 * @param {URLSearchParams} [body]
 */
function authRequest(event, action, body) {
	const headers = new Headers({ cookie: event.request.headers.get('cookie') ?? '' });
	if (body) headers.set('content-type', 'application/x-www-form-urlencoded');
	const url = new URL(`${basePath}/${action}`, event.url);
	return new Request(url, { method: body ? 'POST' : 'GET', headers, body });
}

/**
 * Runs a sign-in or sign-out for a form action: Auth.js's cookies, then its redirect (this site, or
 * Google's sign-in page, which SvelteKit's `redirect` must be allowed to reach). As in Auth.js's
 * SvelteKit package, the CSRF token is not asked for here: SvelteKit refuses form actions posted
 * from other sites.
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @param {string} action
 * @param {string} callbackUrl
 * @returns {Promise<never>}
 */
async function act(event, action, callbackUrl) {
	const request = authRequest(event, action, new URLSearchParams({ callbackUrl }));
	const response = await Auth(request, { ...config, raw, skipCSRFCheck });
	keepCookies(event, response.cookies);
	redirect(302, response.redirect ?? '/', { external: ['https://accounts.google.com'] });
}

/**
 * The sign-in form action (Google). The form may post redirectTo, the page to come back to.
 * @param {import('@sveltejs/kit').RequestEvent} event
 */
export async function signIn(event) {
	const form = await event.request.formData();
	return act(event, 'signin/google', String(form.get('redirectTo') ?? '/'));
}

/**
 * The sign-out form action. The form may post redirectTo; afterwards the person is on /signin.
 * @param {import('@sveltejs/kit').RequestEvent} event
 */
export async function signOut(event) {
	const form = await event.request.formData();
	return act(event, 'signout', String(form.get('redirectTo') ?? '/signin'));
}

/**
 * The visitor's session, or null
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @returns {Promise<import('@auth/core/types').Session | null>}
 */
async function readSession(event) {
	const response = await Auth(authRequest(event, 'session'), { ...config, raw });
	keepCookies(event, response.cookies);
	const session = /** @type {import('@auth/core/types').Session | null | undefined} */ (
		response.body
	);
	return session?.user ? session : null;
}

/**
 * Answers Auth.js's own addresses (/auth/...) and gives every request locals.auth()
 * @type {import('@sveltejs/kit/hooks').Handle}
 */
export const handle = ({ event, resolve }) => {
	event.locals.auth = () => readSession(event);
	const { pathname } = event.url;
	const action = pathname.slice(basePath.length + 1).split('/')[0];
	if (pathname.startsWith(`${basePath}/`) && isAuthAction(action)) {
		return Auth(event.request, config);
	}
	return resolve(event);
};
