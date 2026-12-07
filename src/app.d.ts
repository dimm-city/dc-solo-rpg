// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** The signed-in session, or null; set only while sign-in is on (src/auth.js) */
			auth?: () => Promise<import('@auth/core/types').Session | null>;
		}
		// interface PageData {}
		// interface Platform {}
	}
}

export {};
