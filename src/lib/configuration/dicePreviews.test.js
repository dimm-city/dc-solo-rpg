import { describe, it, expect } from 'vitest';
import { getAllDiceThemes } from './DiceThemes.js';
import { dicePreviews } from './dicePreviews.js';

describe('dicePreviews', () => {
	// The picker leaves out 'white': it is dice-box's default set under a second key
	const pickerThemes = getAllDiceThemes().filter((theme) => theme.key !== 'white');

	it('has a picture for every theme the picker offers', () => {
		for (const theme of pickerThemes) {
			expect(dicePreviews[theme.key], theme.key).toMatch(/\.webp$/);
		}
	});

	it('has no picture without a theme', () => {
		expect(Object.keys(dicePreviews).sort()).toEqual(pickerThemes.map((theme) => theme.key).sort());
	});
});
