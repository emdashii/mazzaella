import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildSite, missingTools } from './browser.mjs';

const skip = missingTools();

describe('image text alternatives', { skip: skip ?? false }, () => {
	let site;
	before(() => {
		site = buildSite();
	});
	after(() => site?.remove());

	test('every post image has a description', () => {
		const missing = [];
		for (const file of readdirSync(join(site.dir, 'posts'), { recursive: true })) {
			if (!file.endsWith('.html')) continue;
			const html = readFileSync(join(site.dir, 'posts', file), 'utf8');
			for (const [tag] of html.matchAll(/<img\b(?:"[^"]*"|'[^']*'|[^>"'])*>/g)) {
				if (!/\salt=["']?[^"'\s>]/.test(tag)) missing.push(`${file}: ${tag}`);
			}
		}
		assert.deepEqual(missing, []);
	});
});
