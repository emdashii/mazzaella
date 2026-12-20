import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, missingTools, openBrowser } from './browser.mjs';

const skip = missingTools();

function submitOn(date, values) {
	const RealDate = Date;
	window.Date = class extends RealDate {
		constructor(...args) {
			super(...(args.length ? args : [new RealDate(...date)]));
		}
	};
	for (const [id, value] of Object.entries(values)) document.getElementById(id).value = value;
	const form = document.getElementById('workHoursForm');
	const valid = form.checkValidity();
	form.requestSubmit();
	const boxes = document.querySelectorAll('.test-container');
	return { valid, text: boxes[boxes.length - 1].textContent.replace(/\s+/g, ' ').trim() };
}

describe('hours calculator page', { skip: skip ?? false }, () => {
	let site;
	let b;
	const submit = async (date, changes = {}) => {
		await b.goto('/posts/hours-calculator/');
		const shown = await b.run(submitOn, date, { workedHours: 30, hourlyGoal: 160, dailyGoal: 8, hourlyRate: '', ...changes });
		assert.doesNotMatch(shown.text, /NaN|Infinity/);
		return shown;
	};
	before(async () => {
		site = buildSite();
		b = await openBrowser(site.dir);
	});
	after(async () => {
		await b?.close();
		site?.remove();
	});

	test('today and the last weekday of the month both count', async () => {
		const friday = await submit([2026, 10, 6, 12]);
		assert.match(friday.text, /Remaining work days this month: 17/);
		assert.match(friday.text, /Days already worked: 4/);
		const lastMonday = await submit([2026, 10, 30, 12]);
		assert.match(lastMonday.text, /Remaining work days this month: 1 /);
	});

	test('a blank rate leaves money out', async () => {
		const { text } = await submit([2026, 10, 6, 12]);
		assert.match(text, /At this rate, you will work 157\.50 hours this month\./);
		assert.doesNotMatch(text, /\$/);
	});

	test('a rate adds money, and fractions are accepted', async () => {
		const { valid, text } = await submit([2026, 10, 6, 12], { workedHours: 30.5, hourlyRate: 20.5 });
		assert.equal(valid, true);
		assert.match(text, /you will work 160\.13 hours this month, making \$3282\.56/);
		assert.match(text, /Money already earned: \$625\.25/);
	});

	test('the first work day makes no projection from days that have not happened', async () => {
		const { text } = await submit([2026, 11, 1, 12], { workedHours: 0 });
		assert.match(text, /Remaining work days this month: 23/);
		assert.match(text, /Days already worked: 0/);
		assert.doesNotMatch(text, /At this rate|Average daily/);
	});

	test('a month that ends on a weekend can run out of work days', async () => {
		const { text } = await submit([2026, 9, 31, 12]);
		assert.match(text, /Behind schedule/);
		assert.match(text, /Remaining work days this month: 0/);
		assert.match(text, /Remaining hours to work: 130\.00/);
		assert.match(text, /No work days are left this month/);
		assert.doesNotMatch(text, /each remaining work day/);
	});

	test('a goal already reached asks for no more hours', async () => {
		const { text } = await submit([2026, 10, 6, 12], { workedHours: 170 });
		assert.match(text, /On track/);
		assert.match(text, /Remaining hours to work: 0\.00/);
		assert.match(text, /reached your Monthly Hourly Goal/);
		assert.doesNotMatch(text, /each remaining work day/);
	});

	test('the results have their own place and the heading stays', async () => {
		await submit([2026, 10, 6, 12]);
		const page = await b.run(() => ({
			ids: document.querySelectorAll('[id="results"]').length,
			heading: document.getElementById('results').textContent,
		}));
		assert.equal(page.ids, 1);
		assert.match(page.heading, /^\W*Results\W*$/);
	});

	test('negative hours are refused', async () => {
		const { valid, text } = await submit([2026, 10, 6, 12], { workedHours: -1 });
		assert.equal(valid, false);
		assert.equal(text, '');
	});
});
