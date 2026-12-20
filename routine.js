// One entry per set. Blank and zero have different meanings.
const card = document.querySelector('.tally')
const fields = Array.from(card.querySelectorAll('select'))
const result = card.querySelector('output')
const game = card.dataset.game
const max = { putting: 5, gate: 10, pace: 4, circle: 12, range: 12 }[game]
for (const field of fields) {
  for (let i = 0; i <= max; i++) field.add(new Option(i + ' of ' + max, i))
}
function compare(label, score, goal, total) {
  const note =
    score === total
      ? 'Perfect set. Try to match it.'
      : score < goal
        ? goal - score + ' short of the target. Aim for ' + (score + 1) + ' next time.'
        : 'Target reached! Try for ' + (score + 1) + ' next time.'
  return label + ' · ' + score + '/' + total + '. ' + note
}
function update() {
  const played = fields.filter((field) => field.value !== '')
  const sum = played.reduce((n, field) => n + Number(field.value), 0)
  if (!played.length) result.textContent = 'Enter your score after each set.'
  else if (game === 'gate') {
    const total = played.length * max
    const note =
      total === 10
        ? 'Finish both distances for a baseline.'
        : sum === 20
          ? 'Clean sweep. Try to match it.'
          : 'Try for ' + (sum + 1) + ' clean strokes next time.'
    result.textContent = sum + (sum === 1 ? ' clean stroke' : ' clean strokes') + ' out of ' + total + '. ' + note
  } else if (game === 'range' || game === 'circle')
    result.textContent = played
      .map((field) =>
        compare(field.dataset.label, Number(field.value), Number(field.dataset.goal), max),
      )
      .join('\n')
  else if (game === 'pace') {
    result.textContent =
      played.length < 3
        ? sum + ' of ' + played.length * max + ' so far. Finish three rounds to compare with 6.'
        : compare('Just Past', sum, 6, 12)
  } else if (played.length < fields.length)
    result.textContent =
      sum + ' of ' + played.length * max + ' so far. Finish all three sides to compare with 8.'
  else result.textContent = compare('Round the Clock', sum, 8, 15)
}
card.onchange = update
card.querySelector('button').onclick = () => window.print()
card.hidden = false
window.addEventListener('pageshow', update)
update()
document.querySelector('a[href="#card"]').hidden = false
// A suggested week contains only drill names. Scores never leave this page.
const weeks = {
  gate: 'gate,-,-,-,gate,-,-',
  pace: '-,pace,-,chip,-,clock,-',
  circle: '-,chip,-,clock,-,chip,-',
  putting: '-,clock,-,pace,-,clock,-',
  range: '-,range,-,chip,-,clock,-',
}
document.querySelector('#add-week').hash = 'week=' + weeks[game]
