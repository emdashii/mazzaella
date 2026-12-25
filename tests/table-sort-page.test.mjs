import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, missingTools, openBrowser } from './browser.mjs';

const skip = missingTools();

const play = (id, name, date) => ({ id, name, quantity: 1, plays: [{ date }], mostRecentPlay: date });

const PLAYS = {
	username: 'defexx',
	totalPlays: 3,
	games: [play('1', 'Hive', '2020-02-01'), play('2', 'Azul', '2020-03-01'), play('3', 'Root', '2020-01-01')],
};

function tableState(table) {
	const headers = [...document.querySelectorAll(`${table} th`)];
	return {
		count: headers.length,
		sorted: headers.filter(th => th.hasAttribute('aria-sort')).map(th => [th.textContent, th.getAttribute('aria-sort')]),
		firstColumn: [...document.querySelectorAll(`${table} tbody tr`)].map(tr => tr.cells[0].textContent),
		focused: document.activeElement.textContent,
	};
}

async function tabTo(b, label) {
	for (let i = 0; i < 80; i++) {
		await b.key('Tab');
		if (await b.run(l => Boolean(document.activeElement.closest('th')) && document.activeElement.textContent === l, label)) return;
	}
	throw new Error(`Tab never reached the "${label}" header`);
}

async function until(b, condition, ...args) {
	for (let i = 0; i < 50; i++) {
		if (await b.run(condition, ...args)) return;
		await new Promise(r => setTimeout(r, 50));
	}
	throw new Error('the table never loaded');
}

describe('table sorting by keyboard', { skip: skip ?? false }, () => {
	let site;
	let b;
	before(async () => {
		site = buildSite();
		b = await openBrowser(site.dir);
		await b.viewport(1440, 900);
	});
	after(async () => {
		await b?.close();
		site?.remove();
	});

	async function sortByKeyboard(table, label) {
		await tabTo(b, label);
		await b.key('Enter');
		const up = await b.run(tableState, table);
		assert.deepEqual(up.sorted, [[label, 'ascending']]);
		assert.equal(up.focused, label);
		assert.deepEqual(up.firstColumn, [...up.firstColumn].sort((x, y) => x.localeCompare(y)));
		await b.key(' ', 'Space');
		const down = await b.run(tableState, table);
		assert.deepEqual(down.sorted, [[label, 'descending']]);
		assert.deepEqual(down.firstColumn, up.firstColumn.reverse());
	}

	test('the collection sorts with Enter and Space', async () => {
		await b.goto('/posts/board-games/');
		await until(b, () => document.querySelectorAll('#collectionTable tbody tr').length > 1);
		await sortByKeyboard('#collectionTable', 'game');
	});

	test('age ranges and player counts sort by number, not by their first digit', async () => {
		await b.goto('/posts/board-games/');
		await until(b, () => document.querySelectorAll('#collectionTable tbody tr').length > 1);
		for (const column of ['bggrecagerange', 'bggrecplayers', 'bggbestplayers']) {
			const values = await b.run(key => {
				const th = document.querySelector(`#collectionTable th[data-column="${key}"]`);
				th.click();
				return [...document.querySelectorAll('#collectionTable tbody tr')].map(tr => tr.cells[th.cellIndex].textContent).filter(Boolean);
			}, column);
			const first = values.map(v => parseInt(v, 10));
			assert.ok(new Set(first).size > 1, `${column} has several values`);
			assert.deepEqual(first, [...first].sort((x, y) => x - y), `${column}: ${[...new Set(values)].join(' | ')}`);
		}
	});

	test('played games sort by keyboard, and refreshing keeps one set of headers', async () => {
		await b.goto('/posts/games-played/');
		await b.run(data => localStorage.setItem('bgg_plays_data', JSON.stringify({ ...data, timestamp: Date.now() })), PLAYS);
		await b.goto('/posts/games-played/');
		await until(b, () => document.querySelectorAll('#playsTable tbody tr').length === 3);
		await sortByKeyboard('#playsTable', 'Game');
		const { count } = await b.run(tableState, '#playsTable');

		await b.run(() => {
			const year = document.getElementById('yearFilter');
			year.value = '2020';
			year.dispatchEvent(new Event('change'));
		});
		assert.deepEqual((await b.run(tableState, '#playsTable')).sorted, []);

		for (let i = 0; i < 2; i++) {
			await b.run(data => {
				getPlaysData = async () => ({ ...data, timestamp: Date.now() });
				document.getElementById('refreshPlays').click();
			}, PLAYS);
			await until(b, () => document.querySelectorAll('#playsTable tbody tr').length === 3);
		}
		assert.equal((await b.run(tableState, '#playsTable')).count, count);
	});
});
