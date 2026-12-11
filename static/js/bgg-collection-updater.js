const COLLECTION_CACHE_KEY = 'bgg_collection_data';
const COLLECTION_CACHE_EXPIRY = 24 * 60 * 60 * 1000;

document.addEventListener('DOMContentLoaded', () => {
	createUpdateControls();

	setTimeout(() => {
		checkAndUpdateCollection();
	}, 500);
});

function createUpdateControls() {
	const tableWrapper = document.querySelector('.collection-table-wrapper');

	const controlsContainer = document.createElement('div');
	controlsContainer.className = 'collection-controls';

	const statusElement = document.createElement('div');
	statusElement.id = 'collectionStatus';
	statusElement.className = 'collection-status';
	const cachedData = getCachedData();
	if (cachedData) {
		const date = new Date(cachedData.timestamp);
		statusElement.textContent = `Last updated: ${date.toLocaleString()}`;
	} else {
		statusElement.textContent = 'Collection not yet updated from BGG';
	}

	const updateButton = document.createElement('button');
	updateButton.id = 'updateCollection';
	updateButton.textContent = 'Update from BGG';
	updateButton.addEventListener('click', () => {
		updateCollectionFromBGG();
	});

	controlsContainer.appendChild(statusElement);
	controlsContainer.appendChild(updateButton);

	const columnToggle = document.querySelector('#columnToggle');
	tableWrapper.insertBefore(controlsContainer, columnToggle.nextSibling);

	addStyles();
}

async function updateCollectionFromBGG() {
	const username = 'defexx';
	const statusElement = document.getElementById('collectionStatus');

	statusElement.textContent = 'Fetching collection from BGG...';
	statusElement.className = 'collection-status loading';

	try {
		const collectionData = await fetchCollectionData(username);

		const formattedData = formatCollectionData(collectionData);

		const cacheData = {
			timestamp: Date.now(),
			data: formattedData,
		};
		localStorage.setItem(COLLECTION_CACHE_KEY, JSON.stringify(cacheData));

		updateTableWithData(formattedData);

		const date = new Date();
		statusElement.textContent = `Last updated: ${date.toLocaleString()}`;
		statusElement.className = 'collection-status success';
	} catch (error) {
		console.error('Error updating collection:', error);
		statusElement.textContent = `Error: ${error.message}`;
		statusElement.className = 'collection-status error';
	}
}

function checkAndUpdateCollection() {
	const cachedData = getCachedData();
	if (cachedData) {
		updateTableWithData(cachedData.data);
	}
}

function getCachedData() {
	const cachedData = localStorage.getItem(COLLECTION_CACHE_KEY);
	if (cachedData) {
		const parsedData = JSON.parse(cachedData);
		const isFresh = Date.now() - parsedData.timestamp < COLLECTION_CACHE_EXPIRY;

		if (isFresh) {
			return parsedData;
		}
	}
	return null;
}

async function fetchCollectionData(username) {
	const url = `https://boardgamegeek.com/xmlapi2/collection?username=${username}&stats=1&comments=1`;

	try {
		let response = await fetch(url);

		if (response.status === 202) {
			await new Promise(resolve => setTimeout(resolve, 3000));
			return fetchCollectionData(username);
		}

		if (!response.ok) {
			throw new Error(`BGG API error: ${response.status}`);
		}

		const text = await response.text();
		const parser = new DOMParser();
		const xml = parser.parseFromString(text, 'application/xml');

		const items = Array.from(xml.querySelectorAll('item'));
		const collectionItems = items.map(item => {
			const itemData = {
				objectid: item.getAttribute('objectid'),
				objectname: item.querySelector('name')?.textContent,
				yearpublished: item.querySelector('yearpublished')?.textContent,
				comment: item.querySelector('comment')?.textContent || '',
			};

			const stats = item.querySelector('stats');
			if (stats) {
				itemData.minplayers = stats.getAttribute('minplayers') || '';
				itemData.maxplayers = stats.getAttribute('maxplayers') || '';
				itemData.playingtime = stats.getAttribute('playingtime') || '';
				itemData.numowned = stats.getAttribute('numowned') || '';

				const ratings = stats.querySelector('rating');
				if (ratings) {
					const userRating = ratings.getAttribute('value');
					itemData.rating = userRating && userRating !== 'N/A' ? userRating : '1.0';

					const avgElement = ratings.querySelector('average');
					if (avgElement) {
						itemData.average = avgElement.getAttribute('value') || '';
					}

					const weightElement = ratings.querySelector('averageweight');
					if (weightElement) {
						itemData.avgweight = weightElement.getAttribute('value') || '';
					}

					const ranks = ratings.querySelectorAll('rank');
					for (const rank of ranks) {
						if (rank.getAttribute('type') === 'subtype' && rank.getAttribute('name') === 'boardgame') {
							const rankValue = rank.getAttribute('value');
							itemData.rank = rankValue !== 'Not Ranked' ? rankValue : '';
							break;
						}
					}
				}
			}

			const status = item.querySelector('status');
			if (status) {
				itemData.own = status.getAttribute('own') === '1' ? '1' : '0';
				itemData.wanttoplay = status.getAttribute('wanttoplay') === '1' ? '1' : '0';
			}

			itemData.numplays = item.querySelector('numplays')?.textContent || '0';

			return itemData;
		});

		const gameIds = collectionItems
			.filter(item => item.own === '1')
			.map(item => item.objectid)
			.join(',');

		const enrichedItems = await fetchGameDetails(gameIds, collectionItems);

		return enrichedItems;
	} catch (error) {
		console.error('Error fetching collection data:', error);
		throw new Error('Failed to fetch collection from BGG');
	}
}

async function fetchGameDetails(gameIds, collectionItems) {
	const batchSize = 20;
	const batches = [];

	for (let i = 0; i < collectionItems.length; i += batchSize) {
		batches.push(collectionItems.slice(i, i + batchSize));
	}

	const enrichedItems = [...collectionItems];

	for (const batch of batches) {
		const batchIds = batch.map(item => item.objectid).join(',');

		try {
			const url = `https://boardgamegeek.com/xmlapi2/thing?id=${batchIds}&stats=1`;
			let response = await fetch(url);

			if (response.status === 202) {
				await new Promise(resolve => setTimeout(resolve, 3000));
				return fetchGameDetails(gameIds, collectionItems);
			}

			if (!response.ok) {
				console.error(`BGG API error: ${response.status}`);
				continue;
			}

			const text = await response.text();
			const parser = new DOMParser();
			const xml = parser.parseFromString(text, 'application/xml');

			const items = Array.from(xml.querySelectorAll('item'));
			items.forEach(item => {
				const gameId = item.getAttribute('id');
				const index = enrichedItems.findIndex(ci => ci.objectid === gameId);

				if (index !== -1) {
					console.log('Found item in collection:', gameId);

					const stats = item.querySelector('statistics');
					if (stats) {
						const ratings = stats.querySelector('ratings');
						if (ratings) {
							const avgElement = ratings.querySelector('average');
							if (avgElement) {
								enrichedItems[index].average = avgElement.getAttribute('value') || '';
							}

							const weightElement = ratings.querySelector('averageweight');
							if (weightElement) {
								enrichedItems[index].avgweight = weightElement.getAttribute('value') || '';
							}

							const ranks = ratings.querySelectorAll('rank');
							for (const rank of ranks) {
								if (
									rank.getAttribute('type') === 'subtype' &&
									rank.getAttribute('name') === 'boardgame'
								) {
									const rankValue = rank.getAttribute('value');
									enrichedItems[index].rank = rankValue !== 'Not Ranked' ? rankValue : '';
									break;
								}
							}
						}
					}
					const polls = item.querySelectorAll('poll');
					polls.forEach(poll => {
						const pollName = poll.getAttribute('name');

						if (pollName === 'suggested_numplayers') {
							const results = Array.from(poll.querySelectorAll('results'));
							let bestPlayerCount = '';
							let highestBestVotes = -1;

							results.forEach(result => {
								const numPlayers = result.getAttribute('numplayers');
								const bestVotes = parseInt(
									result.querySelector('result[value="Best"]')?.getAttribute('numvotes') || '0',
									10,
								);

								if (bestVotes > highestBestVotes) {
									highestBestVotes = bestVotes;
									bestPlayerCount = numPlayers;
								}
							});

							enrichedItems[index].bggbestplayers = bestPlayerCount;

							const recommended = results
								.filter(result => {
									const bestVotes = parseInt(
										result.querySelector('result[value="Best"]')?.getAttribute('numvotes') || '0',
										10,
									);
									const recommendedVotes = parseInt(
										result.querySelector('result[value="Recommended"]')?.getAttribute('numvotes') ||
											'0',
										10,
									);
									const notRecommendedVotes = parseInt(
										result
											.querySelector('result[value="Not Recommended"]')
											?.getAttribute('numvotes') || '0',
										10,
									);
									const totalVotes = bestVotes + recommendedVotes + notRecommendedVotes;

									return totalVotes > 0 && (bestVotes + recommendedVotes) / totalVotes >= 0.6;
								})
								.map(result => result.getAttribute('numplayers'));

							enrichedItems[index].bggrecplayers = recommended.join(', ');
						}

						if (pollName === 'suggested_playerage') {
							const results = poll.querySelector('results');
							if (results) {
								const ageVotes = Array.from(results.querySelectorAll('result')).map(res => ({
									age: res.getAttribute('value'),
									votes: parseInt(res.getAttribute('numvotes'), 10),
								}));

								ageVotes.sort((a, b) => b.votes - a.votes);
								if (ageVotes.length > 0) {
									enrichedItems[index].bggrecagerange = ageVotes[0].age + '+';
								}
							}
						}

						if (pollName === 'language_dependence') {
							const results = poll.querySelector('results');
							if (results) {
								const langVotes = Array.from(results.querySelectorAll('result')).map(res => ({
									dependence: res.getAttribute('value'),
									votes: parseInt(res.getAttribute('numvotes'), 10),
								}));

								langVotes.sort((a, b) => b.votes - a.votes);
								if (langVotes.length > 0) {
									enrichedItems[index].bgglanguagedependence = langVotes[0].dependence;
								}
							}
						}
					});
				}
			});
		} catch (error) {
			console.error('Error fetching game details:', error);
		}
	}

	return enrichedItems;
}

function formatCollectionData(collectionData) {
	return collectionData.filter(item => item.own === '1');
}

function updateTableWithData(data) {
	console.log('Updating table with data:');
	if (data.length > 0) {
		const sample = data[0];
		console.log('Sample game:', sample.objectname);
		console.log('Rating:', sample.rating);
		console.log('Average:', sample.average);
		console.log('Weight:', sample.avgweight);
		console.log('Rank:', sample.rank);
	}

	const config = config1;

	const tbody = document.querySelector('#collectionTable tbody');
	tbody.innerHTML = '';

	data.forEach(row => {
		const tr = document.createElement('tr');
		Object.entries(config.columns).forEach(([key, columnConfig]) => {
			const td = document.createElement('td');
			td.textContent = formatCellData(row[key], key);
			if (!columnConfig.visible) {
				td.style.display = 'none';
			}
			tr.appendChild(td);
		});
		tbody.appendChild(tr);
	});
}

function addStyles() {
	const styleElement = document.createElement('style');
	styleElement.textContent = `
    .collection-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding: 0.5rem 0;
    }

    .collection-status {
      padding: 0.5rem 0.75rem;
      background: var(--bg1);
      border-radius: 4px;
      color: var(--fg);
    }

    .collection-status.loading {
      background-color: var(--bg_h);
    }

    .collection-status.error {
      background-color: rgba(175, 48, 41, 0.12);
      color: var(--red);
    }

    .collection-status.success {
      background-color: rgba(83, 105, 7, 0.10);
    }

    #updateCollection {
      background: var(--bg1);
      color: var(--fg);
      border: 2px solid var(--fg3);
      border-radius: 4px;
      padding: 0.375rem 0.75rem;
      cursor: pointer;
      font-size: 1rem;
      font-family: inherit;
      transition: background-color 0.2s, transform 0.1s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    #updateCollection:hover {
      background: var(--bg_h);
    }

    #updateCollection:active {
      transform: translateY(1px);
    }

    #updateCollection:focus {
      outline: 2px solid var(--fg3);
      outline-offset: 2px;
    }
  `;
	document.head.appendChild(styleElement);
}
