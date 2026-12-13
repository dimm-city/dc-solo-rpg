/**
 * Global test setup for Vitest
 * Runs before all tests
 */

import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock browser APIs that may not be available in test environment
global.matchMedia =
	global.matchMedia ||
	function () {
		return {
			matches: false,
			addListener: vi.fn(),
			removeListener: vi.fn()
		};
	};

// jsdom has no modal dialogs: the library's Dialog opens as a plain one
if (typeof HTMLDialogElement !== 'undefined') {
	// As the browser does: close() gives focus back to what had it when the dialog opened
	const opener = new WeakMap();
	HTMLDialogElement.prototype.showModal ??= function () {
		opener.set(this, document.activeElement);
		this.setAttribute('open', '');
	};
	HTMLDialogElement.prototype.close ??= function () {
		this.removeAttribute('open');
		opener.get(this)?.focus?.();
	};
}

// Mock requestAnimationFrame and cancelAnimationFrame
global.requestAnimationFrame =
	global.requestAnimationFrame ||
	function (callback) {
		return setTimeout(callback, 0);
	};

global.cancelAnimationFrame =
	global.cancelAnimationFrame ||
	function (id) {
		clearTimeout(id);
	};

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
	constructor() {}
	disconnect() {}
	observe() {}
	takeRecords() {
		return [];
	}
	unobserve() {}
};

// Mock canvas for the ambient background (the library's AmbientBackground) in tests
HTMLCanvasElement.prototype.getContext = function () {
	return {
		clearRect: vi.fn(),
		fillRect: vi.fn(),
		fillStyle: '',
		globalAlpha: 1,
		save: vi.fn(),
		restore: vi.fn(),
		shadowBlur: 0,
		shadowColor: ''
	};
};
