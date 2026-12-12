import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the board-game scripts write only errors to the console', () => {
	for (const script of ['bgg-collection-updater.js', 'bgg-plays.js']) {
		const source = readFileSync(new URL(`../static/js/${script}`, import.meta.url), 'utf8');
		const calls = [...source.matchAll(/console\.(?!error\b)\w+\(.*/g)].map(([call]) => call);
		assert.deepEqual(calls, [], script);
	}
});
