import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ORIGIN, buildSite, missingTools } from './browser.mjs';

const skip = missingTools();

describe('links and images within the site', { skip: skip ?? false }, () => {
	let site;
	before(() => {
		site = buildSite();
	});
	after(() => site?.remove());

	test('every local address in the built pages names a file, with the same capitals', () => {
		const files = new Set(readdirSync(site.dir, { recursive: true }).map(f => '/' + f.replaceAll('\\', '/')));
		const missing = [];
		for (const file of files) {
			if (!file.endsWith('.html')) continue;
			const html = readFileSync(join(site.dir, file), 'utf8').replace(/<pre[\s\S]*?<\/pre>/g, '');
			for (const [, double, single, bare] of html.matchAll(/<[a-z][^>]*?\s(?:href|src)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
				const link = (double ?? single ?? bare).replaceAll('&amp;', '&');
				const url = new URL(link, ORIGIN + file);
				if (url.origin !== ORIGIN) continue;
				const path = decodeURIComponent(url.pathname);
				if (!files.has(path) && !files.has(path.replace(/\/?$/, '/index.html'))) missing.push(`${file}: ${link}`);
			}
		}
		assert.deepEqual(missing, []);
	});
});
