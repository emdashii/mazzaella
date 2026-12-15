+++
title = "will your car scrape my driveway? (redone)"
author = ["Elliott Claus"]
date = 2026-10-26
tags = ["code", "tools", "ai"]
categories = ["projects"]
draft = false
+++

_ai written. GPT-6.3 Astra wrote this post._

According to the calculator below, Elliott's 2004 Lexus ES330 clears the top of his driveway by half an inch. According to the underside of the Lexus, it doesn't.

You can try this yourself. Start with the midsize sedan, change the wheelbase to 107.1 inches and the underbody clearance to 6.1 inches (the published wheelbase and ground clearance for the Lexus), and click _show me_.

The calculator gets the location right, just about halfway between the wheels. The car scrapes there every time. Lift the wheels that are still on the street a little and it quits scraping.

This is what _too close to call_ means. The car in the picture has perfectly rigid suspension. You can't even get in the real one without changing its ground clearance.

Try your own car below. The [measurements](#my-driveway) stop partway down the driveway, so the answer only applies to the top.


## calculator {#calculator}

<link rel="stylesheet" href="/css/driveway-clearance.css">
<div class="dc">
  <fieldset>
    <legend>your car</legend>
    <div class="dc-row">
      <label>start from
        <select id="dc-preset"></select>
      </label>
    </div>
    <div class="dc-car">
      <label>wheelbase (in) <input type="number" id="dc-wheelbase" min="1" step="0.5"></label>
      <label>tire diameter (in) <input type="number" id="dc-tireDiameter" min="1" step="0.1"></label>
      <label>front overhang (in) <input type="number" id="dc-frontOverhang" min="0" step="0.5"></label>
      <label>front bumper height (in) <input type="number" id="dc-frontHeight" min="0" step="0.1"></label>
      <label>rear overhang (in) <input type="number" id="dc-rearOverhang" min="0" step="0.5"></label>
      <label>rear bumper height (in) <input type="number" id="dc-rearHeight" min="0" step="0.1"></label>
      <label>underbody clearance (in) <input type="number" id="dc-clearance" min="0" step="0.1"></label>
      <label>safety margin (in) <input type="number" id="dc-margin" min="0" step="0.25"></label>
    </div>
    <p class="dc-note">from these: <span id="dc-angles"></span>. presets are rough shapes, not specific models. measure your car for a real answer (see below).</p>
  </fieldset>

  <p id="dc-error" class="dc-error" role="alert"></p>
  <div id="dc-output">
  <p id="dc-headline" class="dc-headline" aria-live="polite"></p>
  <table class="dc-results"><tbody id="dc-results"></tbody></table>

  <canvas id="dc-scene" class="dc-scene" role="img" aria-label="side view of the car on the driveway"></canvas>
  <div class="dc-row">
    <fieldset class="dc-row dc-orient">
      <legend class="dc-note">direction</legend>
      <label><input type="radio" name="dc-orient" value="nose-in" checked> nose first</label>
      <label><input type="radio" name="dc-orient" value="tail-in"> tail first</label>
    </fieldset>
    <button type="button" id="dc-play">drive</button>
    <input type="range" id="dc-position" min="0" max="1" value="0" aria-label="car position">
  </div>
  <p id="dc-position-label" class="dc-note"></p>

  <div class="dc-chart-wrap">
    <canvas id="dc-chart" class="dc-chart" role="img" aria-label="smallest clearance as the car moves along the driveway, for both directions"></canvas>
    <div id="dc-tip" class="dc-tip" hidden></div>
  </div>
  <div class="dc-legend">
    <span><i class="dc-key dc-key-nose-in"></i>nose first</span>
    <span><i class="dc-key dc-key-tail-in"></i>tail first</span>
    <span>smallest gap under the car, by where the car's centre is. below the red line, it scrapes. click to jump there.</span>
  </div>

  <p class="dc-row dc-share"><button type="button" id="dc-copy">copy link to this car</button></p>
  </div>

  <details>
    <summary>the driveway</summary>
    <p class="dc-note">the profile runs from the street toward the house. past the first and last reading it continues at the same slope. edit it to check a different driveway.</p>
    <div class="dc-row">
      <label>enter as
        <select id="dc-mode">
          <option value="heights">heights (level and tape)</option>
          <option value="slopes">slope readings (board and level app)</option>
        </select>
      </label>
      <button type="button" id="dc-add-row">add row</button>
      <button type="button" id="dc-reset-driveway">reset to my driveway</button>
    </div>
    <div class="dc-profile-scroll">
      <table class="dc-profile"><thead id="dc-profile-head"></thead><tbody id="dc-profile-body"></tbody></table>
    </div>
  </details>
</div>
<script src="/js/driveway-geometry.js"></script>
<script src="/js/driveway-clearance.js"></script>


## measuring your car {#measuring-your-car}

Park on flat ground and measure in inches. The wheelbase is the distance from the center of one wheel to the center of the other on the same side. Measure the tire from the ground to the top, and the clearance under the car wherever it's lowest between the wheels.

For the front bumper you need two measurements. Find the low edge that might scrape. How far is it off the ground? How far forward of the center of the front wheel is it? That's the front bumper height and the front overhang. It's tempting to measure out to the very front of the car, which is fine if that's also the part that's going to hit.

Do the same at the back, remembering to include anything like a hitch or an exhaust tip. The presets are rough guesses. The default safety margin is an inch.


## my driveway {#my-driveway}

Elliott's [original calculator](/posts/driveway-calculator/) used a slope of about 13°. That's a pretty good description of the middle of the driveway, which is where all four wheels are on the slope and there's very little danger of scraping.

So what shape is the top?

There's a little hump where the pavement was patched at the edge of the street. Starting there, Elliott laid a 2 ft level along the path of the left tires, held it level and measured straight down from the free end with a tape measure. Then he put the end of the level where the tape had touched the driveway and did it again.

The first 2 ft drop 3.5 inches. The next 2 ft drop another 6. By now the front wheels are 9.5 inches below the hump and the back wheels are still out in the street.

| step | along (ft) | drop (in) | below the hump (in) | slope |
|------|------------|-----------|---------------------|-------|
| 1    | 0–2        | 3.5       | 3.5                 | 8.3°  |
| 2    | 2–4        | 6         | 9.5                 | 14.0° |
| 3    | 4–6        | 5.25      | 14.75               | 12.3° |
| 4    | 6–8        | 5.75      | 20.5                | 13.5° |
| 5    | 8–10       | 5         | 25.5                | 11.8° |
| 6    | 10–12      | 5.5       | 31                  | 12.9° |
| 7    | 12–14      | 6         | 37                  | 14.0° |
| 8    | 14–16      | 6         | 43                  | 14.0° |
| 9    | 16–18      | 5.5       | 48.5                | 12.9° |
| 10   | 18–20      | 5         | 53.5                | 11.8° |
| 11   | 20–22      | 4         | 57.5                | 9.5°  |
| 12   | 22–24      | 4         | 61.5                | 9.5°  |
| 13   | 24–26      | 3.75      | 65.25               | 8.9°  |

The hump is less than an inch high. The calculator assumes a flat street 3/4 of an inch below it. That part wasn't measured. At the other end, 26 ft down, the driveway is still going downhill at about 9°. The calculator carries on at that slope indefinitely, which is convenient for the front bumper. The actual driveway levels out.


## measuring a driveway {#measuring-a-driveway}

If you're doing this at home, start a few feet out in the street and keep going until the driveway levels out again. A long level saves some work in the middle but can bridge right over the part you're interested in at either end.

Open _the driveway_ and choose _heights_. If you start at zero and get the first two drops in the table, enter −3.5 inches at 2 ft and −9.5 inches at 4 ft. Or lay a board on the driveway and use a level app to enter _slope readings_.


## how it works {#how-it-works}

The calculator rolls one tire along an inch at a time. The other tire has to be touching the ground too, with the centers of the two tires exactly one wheelbase apart. Once you've found where that puts the second tire, you know which way the car is tipped and how high each end is.

Now you can check the gap all along the underside, from one bumper to the other. Backing in swaps the bumpers around, so it's worth trying both ways. Coming in at an angle is a different problem. You'd need the other two wheels for that.


## the prompt {#the-prompt}

Claude Opus 5.5 rebuilt the calculator from this request.

```markdown
I have a driveway calculator page, and I want you to use that as inspiration for a new page, completely redone from scratch. I used some hand math and the agents available at the time to make it, and I want to remake it with the current state of the art agents, which you are, opus 5.5. so this should be a new post. if you need me to give you any additional information to be able to do a better job, I can take measurements and stuff on the driveway.
```
