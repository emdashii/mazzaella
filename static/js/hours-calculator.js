document.addEventListener('DOMContentLoaded', function () {
	const form = document.getElementById('workHoursForm');
	const results = document.getElementById('hours-results');

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		calculateWorkHours();
		document.querySelectorAll('p').forEach(p => {
			const content = p.textContent;
			const highlighted = content.replace(/\d+(?:\.\d+)?/g, match => `<span class="number">${match}</span>`);
			p.innerHTML = highlighted;
		});
	});

	function countWorkDays(year, month, firstDate, lastDate) {
		let workDays = 0;
		for (let date = firstDate; date <= lastDate; date++) {
			const weekday = new Date(year, month, date).getDay();
			if (weekday !== 0 && weekday !== 6) workDays++;
		}
		return workDays;
	}

	function calculateWorkHours() {
		const workedHours = parseFloat(document.getElementById('workedHours').value);
		const hourlyGoal = parseFloat(document.getElementById('hourlyGoal').value);
		const dailyGoal = parseFloat(document.getElementById('dailyGoal').value);
		const hourlyRate = parseFloat(document.getElementById('hourlyRate').value);

		const now = new Date();
		const year = now.getFullYear();
		const month = now.getMonth();
		const lastDate = new Date(year, month + 1, 0).getDate();
		const remainingWorkDays = countWorkDays(year, month, now.getDate(), lastDate);
		const elapsedWorkDays = countWorkDays(year, month, 1, now.getDate() - 1);

		const remainingHours = Math.max(hourlyGoal - workedHours, 0);
		const dailyRequired = remainingHours / remainingWorkDays;
		const goalReached = remainingHours === 0;
		const onTrack = goalReached || dailyRequired <= dailyGoal;
		const hasRate = !Number.isNaN(hourlyRate);
		const making = hours => (hasRate ? `, making $${(hours * hourlyRate).toFixed(2)}` : '');

		const lines = [
			`Remaining work days this month: ${remainingWorkDays}`,
			`Remaining hours to work: ${remainingHours.toFixed(2)}`,
		];
		if (elapsedWorkDays > 0) {
			const projected = workedHours + (remainingWorkDays * workedHours) / elapsedWorkDays;
			lines.push(`At this rate, you will work ${projected.toFixed(2)} hours this month${making(projected)}.`);
		}
		const projectedAtTarget = remainingWorkDays * dailyGoal + workedHours;
		lines.push(
			`At your target hours/day, you will work ${projectedAtTarget.toFixed(2)} hours this month${making(projectedAtTarget)}.`,
		);
		if (elapsedWorkDays > 0) {
			lines.push(`Average daily hours worked so far: ${(workedHours / elapsedWorkDays).toFixed(2)}`);
		}
		lines.push(`Days already worked: ${elapsedWorkDays}`);
		if (hasRate) lines.push(`Money already earned: $${(workedHours * hourlyRate).toFixed(2)}`);

		if (goalReached) {
			lines.push("You've reached your Monthly Hourly Goal.");
		} else if (remainingWorkDays === 0) {
			lines.push('No work days are left this month to reach your Monthly Hourly Goal.');
		} else {
			const aim = onTrack ? 'To stay on track to meet your Monthly Hourly Goal' : 'To get back on track';
			lines.push(`${aim}, work ${dailyRequired.toFixed(2)} hours each remaining work day.`);
		}

		results.innerHTML = `
    <p class="${onTrack ? 'on-track' : 'behind-schedule'}">
        Status: ${onTrack ? 'On track' : 'Behind schedule'}
    </p>
    ${lines.map(line => `<p>${line}</p>`).join('\n    ')}
        `;
	}
});
