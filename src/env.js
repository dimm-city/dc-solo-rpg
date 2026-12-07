import { defineEnvVars } from '@sveltejs/kit/env';

/** @param {string | undefined} value */
const optionalString = (value) => value ?? '';

// Read with `import * as env from '$app/env/private'`. Sign-in with Google needs all three, and only
// while REQUIRE_SIGN_IN in hooks.server.js is on; unset, they are empty strings.
export const variables = defineEnvVars({
	AUTH_SECRET: { schema: optionalString },
	GOOGLE_CLIENT_ID: { schema: optionalString },
	GOOGLE_CLIENT_SECRET: { schema: optionalString }
});
