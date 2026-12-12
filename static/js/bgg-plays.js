const CACHE_KEY = 'bgg_plays_data';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000;

async function initializePlaysTable(config) {
	try {
		const headerRow = document.querySelector('#playsTable thead tr');
		Object.entries(config.columns).forEach(([key, colConfig]) => {
			const th = document.createElement('th');
			th.textContent = colConfig.label;
			th.dataset.column = key;
			if (!colConfig.visible) {
				th.style.display = 'none';
			}
			headerRow.appendChild(th);
		});

		const toggleContainer = document.getElementById('playsColumnToggle');
		Object.entries(config.columns).forEach(([key, colConfig]) => {
			const label = document.createElement('label');
			const checkbox = document.createElement('input');
			checkbox.type = 'checkbox';
			checkbox.checked = colConfig.visible;
			checkbox.dataset.column = key;
			checkbox.addEventListener('change', () => toggleColumn(key, config));
			label.appendChild(checkbox);
			label.appendChild(document.createTextNode(colConfig.label));
			toggleContainer.appendChild(label);
		});

		const playsData = await getPlaysData(config.username);

		populateYearFilter(playsData);

		document.getElementById('yearFilter').addEventListener('change', () => {
			filterAndRenderPlays(playsData, config);
		});

		document.getElementById('refreshPlays').addEventListener('click', () => {
			clearCache();
			clearUI();
			initializePlaysTable(config);
		});

		filterAndRenderPlays(playsData, config);

		document.querySelectorAll('#playsTable th').forEach(th => {
			th.addEventListener('click', () => sortPlaysTable(th.dataset.column, playsData, config));
		});

		updateSummaryStats(playsData);
	} catch (error) {
		console.error('Error initializing plays table:', error);
		document.querySelector('#playsTable tbody').innerHTML =
			'<tr><td colspan="100%">Error loading data. Please try again later.</td></tr>';
	}
}

function filterAndRenderPlays(playsData, config) {
	const yearFilter = document.getElementById('yearFilter').value;

	let filteredData = playsData.games;

	if (yearFilter !== 'all') {
		filteredData = filteredData
			.map(game => {
				const filteredGame = { ...game };
				filteredGame.plays = game.plays.filter(
					play => new Date(play.date).getFullYear().toString() === yearFilter,
				);

				filteredGame.quantity = filteredGame.plays.length;

				if (filteredGame.plays.length > 0) {
					filteredGame.mostRecentPlay = filteredGame.plays[0].date;
				} else {
					filteredGame.mostRecentPlay = '';
				}

				return filteredGame;
			})
			.filter(game => game.quantity > 0);
	}

	renderPlaysTable(filteredData, config.columns);
}

function populateYearFilter(playsData) {
	const yearSelect = document.getElementById('yearFilter');

	while (yearSelect.options.length > 1) {
		yearSelect.remove(1);
	}

	const years = new Set();
	playsData.games.forEach(game => {
		game.plays.forEach(play => {
			const year = new Date(play.date).getFullYear();
			years.add(year);
		});
	});

	[...years]
		.sort((a, b) => b - a)
		.forEach(year => {
			const option = document.createElement('option');
			option.value = year;
			option.textContent = year;
			yearSelect.appendChild(option);
		});

	const currentYear = new Date().getFullYear().toString();
	if ([...years].includes(currentYear)) {
		yearSelect.value = currentYear;
	}
}

async function getPlaysData(username) {
	const cachedData = localStorage.getItem(CACHE_KEY);
	if (cachedData) {
		const parsedData = JSON.parse(cachedData);
		const isFresh = Date.now() - parsedData.timestamp < CACHE_EXPIRY;

		if (isFresh && parsedData.username === username) {
			console.log('Using cached plays data');
			return parsedData;
		}
	}

	console.log('Fetching fresh plays data from BGG API');

	const data = {
		username: username,
		timestamp: Date.now(),
		games: [],
		totalPlays: 0,
	};

	const gameMap = new Map();

	try {
		let page = 1;
		let hasMorePages = true;

		while (hasMorePages) {
			const playsXml = await fetchPlaysXml(username, page);
			const plays = parsePlayData(playsXml);

			plays.forEach(play => {
				const gameId = play.gameId;

				if (!gameMap.has(gameId)) {
					gameMap.set(gameId, {
						id: gameId,
						name: play.gameName,
						quantity: 0,
						plays: [],
						mostRecentPlay: '',
					});
				}

				const gameData = gameMap.get(gameId);
				gameData.quantity += play.quantity || 1;
				gameData.plays.push(play);

			});

			const totalCount = parseInt(playsXml.querySelector('plays').getAttribute('total'), 10);
			hasMorePages = plays.length > 0 && page * 100 < totalCount;
			page++;
		}

		for (const game of gameMap.values()) {
			game.plays.sort((a, b) => new Date(b.date) - new Date(a.date));
			if (game.plays.length > 0) {
				game.mostRecentPlay = game.plays[0].date;
			}
		}

		data.games = Array.from(gameMap.values()).sort((a, b) => b.quantity - a.quantity);

		await enrichWithGameDetails(data.games);

		await enrichWithUserRatings(data.games, username);

		data.totalPlays = data.games.reduce((sum, game) => sum + game.quantity, 0);

		localStorage.setItem(CACHE_KEY, JSON.stringify(data));

		return data;
	} catch (error) {
		console.error('Error fetching plays data:', error);
		throw new Error('Failed to fetch plays data from BGG API');
	}
}

async function fetchPlaysXml(username, page = 1) {
	const url = `https://boardgamegeek.com/xmlapi2/plays?username=${username}&subtype=boardgame&page=${page}`;

	try {
		const response = await fetch(url);

		if (!response.ok) {
			if (response.status === 202) {
				await new Promise(resolve => setTimeout(resolve, 3000));
				return fetchPlaysXml(username, page);
			}

			throw new Error(`API request failed with status ${response.status}`);
		}

		const text = await response.text();
		const parser = new DOMParser();
		return parser.parseFromString(text, 'application/xml');
	} catch (error) {
		console.error('Error fetching XML from BGG API:', error);
		throw error;
	}
}

function parsePlayData(xml) {
	const playElements = xml.querySelectorAll('play');
	const plays = [];

	playElements.forEach(playElement => {
		const play = {
			id: playElement.getAttribute('id'),
			date: playElement.getAttribute('date'),
			quantity: parseInt(playElement.getAttribute('quantity'), 10) || 1,
			gameId: playElement.querySelector('item').getAttribute('objectid'),
			gameName: playElement.querySelector('item').getAttribute('name'),
			players: [],
		};

		const playerElements = playElement.querySelectorAll('player');
		playerElements.forEach(playerElement => {
			play.players.push({
				name: playerElement.getAttribute('name'),
				userid: playerElement.getAttribute('userid'),
				win: playerElement.getAttribute('win') === '1',
				score: playerElement.getAttribute('score'),
				color: playerElement.getAttribute('color'),
			});
		});

		plays.push(play);
	});

	return plays;
}

async function enrichWithUserRatings(games, username) {
	try {
		const url = `https://boardgamegeek.com/xmlapi2/collection?username=${username}&stats=1`;
		let response = await fetch(url);

		if (response.status === 202) {
			console.log('BGG is processing collection request, waiting...');
			await new Promise(resolve => setTimeout(resolve, 3000));
			return enrichWithUserRatings(games, username);
		}

		if (!response.ok) {
			console.error(`Failed to fetch collection data, status: ${response.status}`);
			return;
		}

		const text = await response.text();
		const parser = new DOMParser();
		const xml = parser.parseFromString(text, 'application/xml');

		const itemElements = xml.querySelectorAll('item');
		itemElements.forEach(itemElement => {
			const gameId = itemElement.getAttribute('objectid');
			const game = games.find(g => g.id === gameId);

			if (game) {
				const ratingElement = itemElement.querySelector('rating');
				if (ratingElement) {
					const ratingValue = ratingElement.getAttribute('value');
					if (ratingValue !== 'N/A') {
						game.rating = parseFloat(ratingValue);
					}
				}
			}
		});

		console.log('Collection ratings loaded');
	} catch (error) {
		console.error('Error fetching collection ratings:', error);
	}
}

async function enrichWithGameDetails(games) {
	for (let i = 0; i < games.length; i += 20) {
		const batch = games.slice(i, i + 20);
		const gameIds = batch.map(game => game.id).join(',');

		try {
			const url = `https://boardgamegeek.com/xmlapi2/thing?id=${gameIds}&stats=1`;
			const response = await fetch(url);

			if (!response.ok) {
				if (response.status === 202) {
					await new Promise(resolve => setTimeout(resolve, 3000));
					i -= 20;
					continue;
				}

				console.error(`Failed to fetch game details, status: ${response.status}`);
				continue;
			}

			const text = await response.text();
			const parser = new DOMParser();
			const xml = parser.parseFromString(text, 'application/xml');

			const itemElements = xml.querySelectorAll('item');
			itemElements.forEach(itemElement => {
				const gameId = itemElement.getAttribute('id');
				const game = games.find(g => g.id === gameId);

				if (game) {
					const yearElement = itemElement.querySelector('yearpublished');
					if (yearElement) {
						game.yearpublished = yearElement.getAttribute('value');
					}

					const minplayersElement = itemElement.querySelector('minplayers');
					const maxplayersElement = itemElement.querySelector('maxplayers');
					if (minplayersElement) game.minplayers = minplayersElement.getAttribute('value');
					if (maxplayersElement) game.maxplayers = maxplayersElement.getAttribute('value');

					const playtimeElement = itemElement.querySelector('playingtime');
					if (playtimeElement) game.playingtime = playtimeElement.getAttribute('value');

					const statsElement = itemElement.querySelector('statistics');
					if (statsElement) {
						const ratingElement = statsElement.querySelector('average');
						if (ratingElement) {
							game.averageRating = parseFloat(ratingElement.getAttribute('value')) || 0;
						}

						const weightElement = statsElement.querySelector('averageweight');
						if (weightElement) {
							game.avgweight = parseFloat(weightElement.getAttribute('value')) || 0;
						}

						const rankElement = statsElement.querySelector('rank[type="subtype"][name="boardgame"]');
						if (rankElement && rankElement.getAttribute('value') !== 'Not Ranked') {
							game.rank = parseInt(rankElement.getAttribute('value'), 10);
						}
					}
				}
			});
		} catch (error) {
			console.error('Error enriching game details:', error);
		}
	}
}

function renderPlaysTable(games, columnConfig) {
	const tbody = document.querySelector('#playsTable tbody');
	tbody.innerHTML = '';

	games.forEach(game => {
		const tr = document.createElement('tr');
		Object.entries(columnConfig).forEach(([key, config]) => {
			const td = document.createElement('td');
			td.textContent = formatCellData(game[key], key);
			if (!config.visible) {
				td.style.display = 'none';
			}
			tr.appendChild(td);
		});
		tbody.appendChild(tr);
	});
}

function toggleColumn(column, config) {
	config.columns[column].visible = !config.columns[column].visible;
	const idx = [...document.querySelectorAll('#playsTable th')].findIndex(th => th.dataset.column === column);

	if (idx !== -1) {
		const table = document.getElementById('playsTable');
		const cells = table.querySelectorAll(`tr > *:nth-child(${idx + 1})`);
		cells.forEach(cell => {
			cell.style.display = config.columns[column].visible ? '' : 'none';
		});
	}
}

function formatCellData(value, column) {
	if (value === null || value === undefined || value === '') return '';

	switch (column) {
		case 'mostRecentPlay':
			return formatDate(value);
		case 'averageRating':
		case 'rating':
			return value ? parseFloat(value).toFixed(1) : '1.0';
		case 'avgweight':
			return value ? parseFloat(value).toFixed(1) : '';
		case 'playerWins':
		case 'playerPlays':
		case 'quantity':
			return value.toString();
		default:
			return value;
	}
}

function formatDate(dateString) {
	if (!dateString) return '';

	const date = new Date(dateString);
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	});
}

function sortPlaysTable(column, playsData, config) {
	const table = document.getElementById('playsTable');
	const th = table.querySelector(`th[data-column="${column}"]`);
	const isAsc = !th.classList.contains('sort-asc');

	table.querySelectorAll('th').forEach(header => {
		header.classList.remove('sort-asc', 'sort-desc');
	});
	th.classList.add(isAsc ? 'sort-asc' : 'sort-desc');

	const yearFilter = document.getElementById('yearFilter').value;
	let dataToSort = [...playsData.games];

	if (yearFilter !== 'all') {
		dataToSort = dataToSort
			.map(game => {
				const filteredGame = { ...game };
				filteredGame.plays = game.plays.filter(
					play => new Date(play.date).getFullYear().toString() === yearFilter,
				);
				filteredGame.quantity = filteredGame.plays.length;

				if (filteredGame.plays.length > 0) {
					filteredGame.mostRecentPlay = filteredGame.plays[0].date;
				} else {
					filteredGame.mostRecentPlay = '';
				}

				return filteredGame;
			})
			.filter(game => game.quantity > 0);
	}

	dataToSort.sort((a, b) => {
		let aVal = a[column];
		let bVal = b[column];

		switch (column) {
			case 'mostRecentPlay':
				aVal = aVal ? new Date(aVal) : new Date(0);
				bVal = bVal ? new Date(bVal) : new Date(0);
				break;
			case 'quantity':
			case 'rank':
			case 'yearpublished':
			case 'playingtime':
			case 'minplayers':
			case 'maxplayers':
				aVal = aVal ? parseInt(aVal, 10) : 0;
				bVal = bVal ? parseInt(bVal, 10) : 0;
				break;
			case 'averageRating':
			case 'rating':
			case 'avgweight':
				aVal = aVal ? parseFloat(aVal) : 0;
				bVal = bVal ? parseFloat(bVal) : 0;
				break;
		}

		if (aVal === bVal) return 0;
		if (aVal === '' || aVal === null || aVal === undefined) return 1;
		if (bVal === '' || bVal === null || bVal === undefined) return -1;

		return isAsc ? (aVal > bVal ? 1 : -1) : aVal < bVal ? 1 : -1;
	});

	renderPlaysTable(dataToSort, config.columns);
}

function updateSummaryStats(playsData) {
	const yearFilter = document.getElementById('yearFilter').value;

	let totalPlays = 0;
	let filteredGames = [];

	if (yearFilter === 'all') {
		totalPlays = playsData.totalPlays;
		filteredGames = playsData.games;
	} else {
		filteredGames = playsData.games.filter(game => {
			const playsInYear = game.plays.filter(play => new Date(play.date).getFullYear().toString() === yearFilter);

			if (playsInYear.length > 0) {
				totalPlays += playsInYear.length;
				return true;
			}
			return false;
		});
	}

	document.getElementById('totalPlays').textContent = `Total Plays: ${totalPlays}`;
	document.getElementById('uniqueGames').textContent = `Unique Games: ${filteredGames.length}`;
	document.getElementById('lastUpdated').textContent = `Last Updated: ${formatDate(new Date(playsData.timestamp))}`;
}

function clearCache() {
	localStorage.removeItem(CACHE_KEY);
}

function clearUI() {
	const headerRow = document.querySelector('#playsTable thead tr');
	headerRow.innerHTML = '';

	const tbody = document.querySelector('#playsTable tbody');
	tbody.innerHTML = '';

	const toggleContainer = document.getElementById('playsColumnToggle');
	toggleContainer.innerHTML = '';

	const yearFilter = document.getElementById('yearFilter');
	while (yearFilter.options.length > 1) {
		yearFilter.remove(1);
	}

	document.getElementById('totalPlays').textContent = 'Total Plays: Loading...';
	document.getElementById('uniqueGames').textContent = 'Unique Games: Loading...';
	document.getElementById('lastUpdated').textContent = 'Last Updated: Refreshing...';
}
