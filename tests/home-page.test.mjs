import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, missingTools, openBrowser } from './browser.mjs';

const skip = missingTools();

describe('home page on a phone', { skip: skip ?? false }, () => {
	let site;
	let b;
	before(async () => {
		site = buildSite();
		b = await openBrowser(site.dir);
		await b.viewport(390, 844);
		await b.goto('/');
	});
	after(async () => {
		await b?.close();
		site?.remove();
	});

	for (const [theme, dark] of [['light', false], ['dark', true]]) {
		test(`the ${theme} logo fits and nothing scrolls sideways`, async () => {
			const page = await b.run(on => {
				document.body.classList.toggle('darkmode', on);
				const logo = [...document.querySelectorAll('.theme-aware-image img')].find(img => img.offsetWidth > 0);
				const { right, width } = logo.getBoundingClientRect();
				return { right, width, scrollWidth: document.documentElement.scrollWidth };
			}, dark);
			assert.ok(page.width > 300, `logo is ${page.width}px wide`);
			assert.ok(page.right <= 390, `logo ends at ${page.right}px`);
			assert.equal(page.scrollWidth, 390);
		});
	}
});
