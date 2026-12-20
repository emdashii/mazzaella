const MAX_COMBINATIONS = 20000;

function customInput() {
	document.getElementById('minFoldLength').value = 20;
	document.getElementById('minBuryLength').value = 5;
	document.getElementById('length1').value = 6;
	document.getElementById('length2').value = 12;
	document.getElementById('length3').value = 40;
	document.getElementById('length4').value = 110;
	document.getElementById('length1type').value = 'loop';
	document.getElementById('length2type').value = 'loop';
	document.getElementById('length3type').value = 'dogbone';
	document.getElementById('length4type').value = 'dogbone';
}
document.addEventListener('DOMContentLoaded', function () {
	const form = document.getElementById('suspensionDefinitionForm');
	const results = document.getElementById('results');
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		calculateSuspensionOptions();
		document.querySelectorAll('p').forEach(p => {
			const content = p.textContent;
			const highlighted = content.replace(/\d+(?:\.\d+)?/g, match => `<span class="number">${match}</span>`);
			p.innerHTML = highlighted;
		});
	});
	function isPositive(number) {
		return Number.isFinite(number) && number > 0;
	}

	function findProblem(minFoldLength, minBuryLength, ropes) {
		if (!isPositive(minFoldLength)) return 'minimum fold length must be more than 0.';
		if (!Number.isFinite(minBuryLength) || minBuryLength < 0) return 'minimum bury length must be 0 or more.';
		const badRope = ropes.findIndex(rope => !isPositive(rope.length));
		if (badRope !== -1) return `suspension length ${badRope + 1} must be more than 0.`;
		const combinations = ropes.reduce(
			(count, rope) => count * (getFoldedLengths(rope.length, minFoldLength).length + 1),
			1,
		);
		if (combinations > MAX_COMBINATIONS) return 'too many combinations to list. use a larger minimum fold length.';
		return '';
	}

	function getFoldedLengths(originalLength, minFoldLength) {
		const lengths = [];
		let currentLength = originalLength;
		let folds = 0;

		lengths.push({ length: currentLength, folds: folds });

		while (currentLength >= minFoldLength * 2) {
			currentLength = currentLength / 2;
			folds++;
			lengths.push({ length: currentLength, folds: folds });
		}

		return lengths;
	}

	function calculateSuspensionOptions() {
		const minFoldLength = parseFloat(document.getElementById('minFoldLength').value);
		const minBuryLength = parseFloat(document.getElementById('minBuryLength').value);
		const ropes = [1, 2, 3, 4].map(number => ({
			length: parseFloat(document.getElementById(`length${number}`).value),
			type: document.getElementById(`length${number}type`).value,
		}));

		const problem = findProblem(minFoldLength, minBuryLength, ropes);
		document.getElementById('suspension-error').textContent = problem;
		if (problem) {
			results.innerHTML = '';
			return;
		}

		const ropeRequirements = ropes.map(({ length, type }, index) => ({
			loopNumber: index + 1,
			loopLength: length,
			type: type,
			ropeNeeded: (type === 'dogbone' ? length : length * 2) + minBuryLength * 2,
		}));
		const totalRopeNeeded = ropeRequirements.reduce((sum, req) => sum + req.ropeNeeded, 0);
		const lengthCombinations = new Map();
		function* generateCombinations(arr, size) {
			if (size === 1) {
				for (let i = 0; i < arr.length; i++) {
					yield [arr[i]];
				}
				return;
			}

			for (let i = 0; i < arr.length; i++) {
				const first = arr[i];
				const remaining = arr.slice(i + 1);
				for (const combo of generateCombinations(remaining, size - 1)) {
					yield [first, ...combo];
				}
			}
		}

		function calculateCombinations(lengths) {
			const loopData = lengths.map((length, index) => ({
				originalLength: length,
				loopIndex: index + 1,
				foldedOptions: getFoldedLengths(length, minFoldLength),
			}));

			const indices = [...Array(loopData.length).keys()];

			for (let numLoops = 1; numLoops <= loopData.length; numLoops++) {
				for (const indexCombo of generateCombinations(indices, numLoops)) {
					const foldingCombos = indexCombo.map(index => loopData[index].foldedOptions);

					const cartesian = (...arrays) =>
						arrays.reduce((acc, array) => acc.flatMap(x => array.map(y => [...x, y])), [[]]);

					const allFoldingCombos = cartesian(...foldingCombos);

					allFoldingCombos.forEach(foldingCombo => {
						const sum = foldingCombo.reduce((acc, fold) => acc + fold.length, 0);
						const combination = foldingCombo.map((fold, i) => ({
							loopIndex: loopData[indexCombo[i]].loopIndex,
							originalLength: loopData[indexCombo[i]].originalLength,
							folds: fold.folds,
						}));
						lengthCombinations.set(sum, [...(lengthCombinations.get(sum) || []), combination]);
					});
				}
			}
		}
		function calculateAverageSpacing(sortedLengths) {
			if (sortedLengths.length < 2) return 0;

			let spacings = [];
			for (let i = 1; i < sortedLengths.length; i++) {
				spacings.push(sortedLengths[i] - sortedLengths[i - 1]);
			}

			const avgSpacing = spacings.reduce((sum, spacing) => sum + spacing, 0) / spacings.length;
			const minSpacing = Math.min(...spacings);
			const maxSpacing = Math.max(...spacings);

			return {
				average: avgSpacing,
				minimum: minSpacing,
				maximum: maxSpacing,
			};
		}

		function formatCombination(combination) {
			return combination
				.map(part => {
					const foldText = part.folds > 0 ? ` (folded ${part.folds}x)` : ' (unfolded)';
					return `Length ${part.loopIndex} (${part.originalLength}")` + foldText;
				})
				.join(' + ');
		}

		calculateCombinations(ropes.map(rope => rope.length));

		const sortedLengths = Array.from(lengthCombinations.keys()).sort((a, b) => a - b);
		const spacing = calculateAverageSpacing(sortedLengths);

		const resultsDiv = document.getElementById('results');
		let html = '<div class="container mt-4">';

		html += '<div class="card mb-4">';
		html += '<div class="card-header"><strong>Summary</strong></div>';
		html += '<div class="card-body">';
		html += `<h5 class="mb-3">Length Coverage</h5>`;
		html += `<p>Number of possible lengths: ${sortedLengths.length}</p>`;
		html += `<p>Range: ${sortedLengths[0].toFixed(1)} to ${sortedLengths[sortedLengths.length - 1].toFixed(
			1,
		)} inches (${(sortedLengths[sortedLengths.length - 1].toFixed(1) / 12).toFixed(1)} feet)</p>`;

		html += `<h5 class="mb-3 mt-4">Length Spacing</h5>`;
		html += `<p>Average spacing between lengths: ${spacing.average.toFixed(1)} inches</p>`;
		html += `<p>Minimum spacing: ${spacing.minimum.toFixed(1)} inches</p>`;
		html += `<p>Maximum spacing: ${spacing.maximum.toFixed(1)} inches</p>`;

		html += `<h5 class="mb-3 mt-4">Rope Requirements</h5>`;
		html += '<div class="table-responsive"><table class="table table-sm">';
		html += '<thead><tr><th>#</th><th>Length</th><th>Type</th><th>Rope Needed</th></tr></thead>';
		html += '<tbody>';

		ropeRequirements.forEach(req => {
			html += `<tr>
      <td>Length ${req.loopNumber}</td>
      <td>${req.loopLength.toFixed(1)}"</td>
      <td>${req.type}</td>
      <td>${req.ropeNeeded.toFixed(1)}"</td>
  </tr>`;
		});

		html += `<tr class="table-active">
  <td colspan="3"><strong>Total Rope Needed</strong></td>
  <td><strong>${totalRopeNeeded.toFixed(1)} or ${(totalRopeNeeded.toFixed(1) / 12).toFixed(1)} feet</strong></td>
</tr>`;
		html += '</tbody></table></div>';

		html += '</div></div>';

		html += '<div class="card">';
		html += '<div class="card-header"><strong>All Possible Lengths and Combinations</strong></div>';
		html += '<div class="card-body">';

		sortedLengths.forEach(length => {
			html += '<div class="mb-4">';
			html += `<h5 class="mb-2">${length.toFixed(1)}"</h5>`;
			html += '<ul class="list-unstyled ms-3">';
			lengthCombinations.get(length).forEach(combination => {
				html += `<li class="mb-1">→ ${formatCombination(combination)}</li>`;
			});
			html += '</ul></div>';
		});

		html += '</div></div></div>';

		results.innerHTML = html;
	}
});
