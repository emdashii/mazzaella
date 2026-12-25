import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, missingTools, openBrowser } from './browser.mjs';

const skip = missingTools();

function submitPreset(changes, skipNativeChecks) {
	customInput();
	for (const [id, value] of Object.entries(changes)) document.getElementById(id).value = value;
	const form = document.getElementById('suspensionDefinitionForm');
	if (skipNativeChecks) form.dispatchEvent(new Event('submit', { cancelable: true }));
	else form.requestSubmit();
	return {
		valid: form.checkValidity(),
		error: document.getElementById('suspension-error')?.textContent,
		results: document.getElementById('results').textContent,
	};
}

describe('hammock suspension page', { skip: skip ?? false }, () => {
	let site;
	let b;
	const submit = async (changes, skipNativeChecks = false) => {
		await b.goto('/posts/hammock-suspension/');
		return b.run(submitPreset, changes, skipNativeChecks);
	};
	before(async () => {
		site = buildSite();
		b = await openBrowser(site.dir);
	});
	after(async () => {
		await b?.close();
		site?.remove();
	});

	test('the preset lists 47 lengths from 6 to 168 inches', async () => {
		const { error, results } = await submit({});
		assert.match(results, /Number of possible lengths: 47/);
		assert.match(results, /Range: 6\.0 to 168\.0 inches/);
		assert.equal(error, '');
	});

	test('a blank form starts with one loop and three dogbones', async () => {
		await b.goto('/posts/hammock-suspension/');
		const types = await b.run(() => [1, 2, 3, 4].map(n => document.getElementById(`length${n}type`).value));
		assert.deepEqual(types, ['loop', 'dogbone', 'dogbone', 'dogbone']);
	});

	test('fractional lengths are accepted', async () => {
		const { valid, results } = await submit({ length1: 6.5, minBuryLength: 0 });
		assert.equal(valid, true);
		assert.match(results, /Range: 6\.5 to 168\.5 inches/);
	});

	test('a tiny fold minimum is refused instead of listing too many combinations', async () => {
		const { valid, error, results } = await submit({ minFoldLength: 0.1, length3: 1e9, length4: 1e9 });
		assert.equal(valid, true);
		assert.match(error, /larger minimum fold length/);
		assert.equal(results, '');
	});

	for (const [field, value, message] of [
		['length2', '', /length 2 must be more than 0/],
		['length3', -5, /length 3 must be more than 0/],
		['minBuryLength', -1, /bury length must be 0 or more/],
		['minFoldLength', 0, /fold length must be more than 0/],
		['minFoldLength', -1, /fold length must be more than 0/],
	]) {
		test(`${field} "${value}" is refused by the form and by the script`, async () => {
			const { valid, error, results } = await submit({ [field]: value }, true);
			assert.equal(valid, false);
			assert.match(error, message);
			assert.equal(results, '');
		});
	}
});
