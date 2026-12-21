const drills = {
  "tee": [
    "Fairway Finder",
    "range",
    "Pick two markers 40 yards apart at driving distance. Grip down an inch and make a three-quarter swing. Follow with a normal drive. Repeat in pairs. Count both kinds of drive between the markers.",
    "In play"
  ],
  "iron": [
    "Three Flags",
    "range",
    "Pick near, middle and far flags within wedge to mid-iron range. Change targets every shot. Count finishes on the chosen green, or within 15 yards of the flag if there’s no green.",
    "On target"
  ],
  "chip": [
    "Chip to a Circle",
    "chip",
    "From short grass, chip with a wedge at a circle 6 feet across, 10 yards away. Mark it with tees. Count first bounces inside the circle.",
    "Landed inside"
  ],
  "putt": [
    "Just Past",
    "green",
    "Put a tee 18 inches past the hole. Putt once from 10, 15, 20 and 25 feet in mixed order. Repeat for three rounds. Count makes and putts that stop between the hole and tee.",
    "Made or just past"
  ]
};
const byId = id => document.getElementById(id);
const outcome = byId('outcome');
function show(label, headline, detail) {
  byId('label').textContent = label;
  byId('headline').textContent = headline;
  byId('verdict').textContent = detail;
  outcome.hidden = false;
}
byId('tool').hidden = false;
byId('save').onclick = () => window.print();

if (byId('build')) {
  const categories = Object.keys(drills);
  const inputs = categories.map(byId);
  const error = byId('error');
  byId('tool').oninput = () => {
    outcome.hidden = true;
    error.textContent = '';
  };
  byId('build').onclick = () => {
    const counts = inputs.map(input => input.valueAsNumber);
    const invalid = inputs.find(input => !input.validity.valid);
    if (invalid || counts.reduce((sum,n) => sum + n, 0) > 18) {
      error.textContent = 'Use whole numbers from 0 to 18. Count each hole once, up to 18 holes total.';
      (invalid || inputs[0]).focus();
      return;
    }
    const max = Math.max(...counts);
    if (!max) {
      error.textContent = 'No pattern to work on yet. Mark the first costly miss on your next scorecard, or try the putting test below.';
      return;
    }
    const tie = counts.filter(n => n === max).length > 1;
    const key = categories[counts.indexOf(max)];
    const [title, facility, setup, unit] = drills[key];
    const place = {range:'Driving range',chip:'Chipping green',green:'Putting green'}[facility];
    const band = Number(byId('band').value);
    const reps = key === 'tee' ? band + ' rehearsal ' + (band === 1 ? 'pair' : 'pairs') :
      key === 'putt' ? (band*2) + ' unscored putts, alternating 10 and 25 feet' :
      (band*3) + ' unscored shots';
    const reason = tie ? 'Tied at ' + max + '. We start with the first tied category on the card.' :
      max + (max === 1 ? ' hole' : ' holes') + ' · ' + byId(key).parentElement.textContent + '.';
    show('Break 90  /  ' + place, title, reason + ' ' + setup);
    const schedule = byId('schedule');
    schedule.replaceChildren();
    function row(heading, description) {
      const h = document.createElement('h3');
      h.textContent = heading;
      const p = document.createElement('p');
      p.textContent = description;
      schedule.append(h,p);
    }
    const warmup = facility === 'range' ? 'Start with six easy wedges. ' : '';
    row('01   /   Set a baseline', warmup + 'Take ' + reps + '. Then score 12 attempts. ' + unit + ' ____ / 12.');
    row('02   /   Return later this week', 'Repeat the same warm-up, rehearsal and test. Aim for one more success, or match a perfect 12. ' + unit + ' ____ / 12.');
    row('Next round', 'Count doubles or worse that start with the same miss. Compare over several rounds.');
    outcome.focus();
  };
} else {
  const inputs = [1,2,3].map(n => byId('v'+n));
  const message = byId('message');
  const sample = byId('sample');
  let demo = false;
  function update() {
    outcome.hidden = true;
    const invalid = inputs.some(input => !input.validity.valid);
    const scores = inputs.map(input => input.valueAsNumber);
    const played = scores.filter(Number.isFinite);
    sample.hidden = !demo && (invalid || played.length > 0);
    sample.textContent = demo ? 'Clear example and start' : 'Try example scores';
    byId('chart').replaceChildren(...scores.map(n => {
      const bar = document.createElement('div');
      for (let i = 1; i <= 15; i++) {
        const tick = document.createElement('i');
        if (!invalid && i <= n) tick.className = 'made';
        bar.append(tick);
      }
      return bar;
    }));
    if (invalid || !played.length) {
      message.textContent = invalid ? 'Enter whole numbers from 0 to 15.' : '';
      return;
    }
    const last = played.at(-1);
    const change = last - played[0];
    const result = played.length === 1 ? 'Baseline set' : change === 0 ? 'Level with your first score' :
      Math.abs(change) + (change > 0 ? ' more' : ' fewer') + (Math.abs(change) === 1 ? ' make' : ' makes') + ' than your first score';
    const target = last === 15 ? 'Try to repeat a perfect 15.' : 'Next target · ' + (last+1) + ' of 15.';
    message.textContent = (demo ? 'Example · ' : '') + result + '. ' + target;
    const label = demo ? 'Example scores' : 'Round the Clock';
    show(label + ' / ' + played.length + ' of 3 visits', last + ' of 15 · ' + (last === 15 ? 'Perfect round' : 'Aim for ' + (last + 1) + ' next'),
      scores.map((s,i) => 'Visit ' + (i+1) + ' · ' + (Number.isFinite(s) ? s + '/15' : '—')).join('   /   '));
    byId('schedule').textContent = 'Putt from 3, 4, 5, 6 and 7 feet on each of three lines. Keep the hole and lines the same.';
  }
  sample.onclick = () => {
    demo = !demo;
    inputs.forEach((input,i) => {
      input.readOnly = demo;
      input.value = demo ? [6,8,9][i] : '';
    });
    update();
    if (!demo) inputs[0].focus();
  };
  inputs.forEach(input => input.oninput = update);
  update();
}
