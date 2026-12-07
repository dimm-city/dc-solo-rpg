import adapter from 'svelte-adapter-azure-swa';
import devtoolsJson from 'vite-plugin-devtools-json';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { svelteTesting } from '@testing-library/svelte/vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ customStaticWebAppConfig: { platform: { apiRuntime: 'node:22' } } }),
			version: {
				name: process.env.npm_package_version || 'development'
			}
		}),
		devtoolsJson(),
		svelteTesting()
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}'],
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./src/test-setup.js'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			include: ['src/lib/**/*.{js,ts,svelte}'],
			exclude: ['**/*.spec.js', '**/*.test.js', '**/test-setup.js']
		}
	}
});
