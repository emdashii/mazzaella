import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { DrivewayCalculator } = require('../static/js/driveway.js');

test('a wheel on the curve uses the slope of the road under it', () => {
	const calculator = new DrivewayCalculator();
	for (const [angle, radius] of [[5, 900], [13, 100], [25, 200], [50, 400]]) {
		const curveEnd = radius * Math.tan((angle * Math.PI) / 360);
		for (const x of [-0.5 * curveEnd, 0, 0.5 * curveEnd, 0.9 * curveEnd]) {
			const rise = calculator.groundHeight(x + 1e-4, angle, radius) - calculator.groundHeight(x - 1e-4, angle, radius);
			const expected = Math.atan(rise / 2e-4);
			const actual = calculator.getGroundSlope(x, angle, radius);
			assert.ok(Math.abs(actual - expected) < 1e-6, `${angle}° hill, ${radius} in radius, x ${x}: ${actual}, road is ${expected}`);
		}
	}
});

test('the road has no step where the curve meets the hill or the flat', () => {
	const calculator = new DrivewayCalculator();
	for (const [angle, radius] of [[5, 900], [13, 100], [25, 200], [50, 400]]) {
		const steepest = Math.tan((angle * Math.PI) / 180);
		for (let x = -radius; x < radius; x += 0.1) {
			const rise = calculator.groundHeight(x + 0.1, angle, radius) - calculator.groundHeight(x, angle, radius);
			assert.ok(rise > -1e-9 && rise < 0.1 * steepest + 1e-9, `${angle}° hill, ${radius} in radius: ${rise} in step at x ${x}`);
		}
	}
});

test('a car that clears the curve is not reported as scraping', () => {
	const calculator = new DrivewayCalculator();
	const shown = {};
	calculator.getValues = () => ({ wheelbase: 95, clearance: 5, angle: 25, radius: 200, carPosition: -80 });
	calculator.updateResults = (willScrape, centerClearance) => Object.assign(shown, { willScrape, centerClearance });
	calculator.calculate();
	assert.equal(shown.willScrape, false);
	assert.ok(Math.abs(shown.centerClearance - 0.35) < 0.01, `center clearance ${shown.centerClearance}`);
});

test('moving the car updates the scrape answer', () => {
	const elements = {};
	const element = id => (elements[id] ??= { value: '', style: {}, addEventListener: (type, listener) => (elements[id][type] = listener) });
	const values = { wheelbase: 108, clearance: 5, angle: 13, radius: 100, carPosition: -100 };
	for (const [id, value] of Object.entries(values)) element(id).value = String(value);
	globalThis.document = { getElementById: element };
	try {
		const calculator = new DrivewayCalculator();
		calculator.draw = () => {};
		calculator.setupEventListeners();
		const answers = [-100, -50, 20].map(position => {
			elements.carPosition.value = String(position);
			elements.carPosition.input({ target: elements.carPosition });
			return elements.willScrape?.textContent;
		});
		assert.deepEqual(answers, ['NO', 'YES', 'NO']);
	} finally {
		delete globalThis.document;
	}
});
