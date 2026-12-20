+++
title = "hours calculator"
author = ["Elliott Claus"]
date = 2024-09-10
tags = ["code", "javascript", "reference", "tools"]
categories = ["notes"]
draft = false
+++

## a touch of motivation to see if i'm on track {#a-touch-of-motivation-to-see-if-i-m-on-track}


### Calculator Form {#calculator-form}

<form id="workHoursForm" class="test-container">
  <label for="workedHours">Monthly Hours Worked:</label>
  <input type="number" id="workedHours" min="0" step="any" required />
  <br />
  <label for="hourlyGoal">Monthly Hourly Goal:</label>
  <input type="number" id="hourlyGoal" min="0" step="any" required />
  <br />
  <label for="dailyGoal">Ideal Hours/Day:</label>
  <input type="number" id="dailyGoal" min="0" step="any" required />
  <br />
  <label for="hourlyRate">Hourly Rate:</label>
  <input type="number" id="hourlyRate" min="0" step="any" />
  <br />
  <input type="submit" value="Calculate" />
</form>


### Results {#results}

<div id="hours-results" class="test-container" role="status"></div>
<script src="../../js/hours-calculator.js"></script>
