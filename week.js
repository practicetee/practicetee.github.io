const schedule = document.querySelector('#week')
const preset = document.querySelector('#preset')
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const drills = {
  range: [
    '30-ball range routine',
    '30-ball-driving-range-routine.html',
    'Driving range',
    'Hit 6 easy warm-ups. Choose 3 flags and change targets on every shot. Aim for 5 of 12 greens. Then alternate a shorter swing and a normal drive, aiming for 6 of 12 drives between markers 40 yards apart.',
    'Greens ___ / 12     Fairways ___ / 12',
  ],
  chip: [
    'Chip to a Circle',
    'chipping-landing-spot-drill.html',
    'Chipping green',
    'Chip from short grass with a wedge. Mark a circle 6 feet across, 10 yards away. Land 6 of 12 inside on the first bounce.',
    'Inside ___ / 12',
  ],
  clock: [
    'Round the Clock',
    'clock-putting-drill.html',
    'Putting green',
    'Putt once from 3, 4, 5, 6 and 7 feet. Move the line twice to play three sides. Aim to hole 8 of 15.',
    'Made ___ / 15',
  ],
  gate: [
    'Two-book gate',
    'putting-at-home.html',
    'At home',
    'Leave half an inch between each end of the putter and a book. Putt to a coin 10 times from 4 feet, then 10 from 6 feet. Count strokes that miss both books.',
    'Clean ___ / 20',
  ],
  pace: [
    'Just Past',
    'putting-distance-control.html',
    'Putting green',
    'Putt from 10, 15, 20 and 25 feet in a different order for three rounds. Aim for 6 makes or finishes up to 18 inches past the cup in 12 putts.',
    'In range ___ / 12',
  ],
}
const plans = [
  { 1: 'range', 3: 'chip', 5: 'clock' },
  { 1: 'chip', 3: 'pace', 5: 'clock' },
  { 0: 'gate', 4: 'gate' },
  { 2: 'range', 6: 'range' },
]
const controls = days.map((day) => {
  const label = document.createElement('label')
  label.textContent = day
  const select = document.createElement('select')
  select.add(new Option('Off', ''))
  for (const [key, [name]] of Object.entries(drills)) select.add(new Option(name, key))
  select.onchange = () => {
    preset.selectedIndex = plans.length
    renderWeek()
  }
  label.append(select)
  document.querySelector('#days').append(label)
  return select
})
const paper = document.querySelector('#paper')
const saveWeek = document.querySelector('#save-week')
const copyWeek = document.querySelector('#copy-week')
const message = document.querySelector('#week-message')
const custom = new Option('Custom week')
custom.disabled = true
preset.add(custom)
function renderWeek() {
  message.textContent = ''
  schedule.replaceChildren()
  const total = controls.filter((el) => el.value).length
  document.querySelector('#week-title').textContent = total
    ? 'Your ' + total + ' practice ' + (total === 1 ? 'day' : 'days')
    : 'Choose a drill on any day'
  paper.hidden = saveWeek.hidden = total === 0
  copyWeek.hidden = !total || !/^https?:$/.test(location.protocol)
  const hash = '#week=' + controls.map((c) => c.value || '-').join(',')
  if (location.hash.startsWith('#week=') && location.hash !== hash)
    history.replaceState(null, '', hash)
  for (const [i, field] of controls.entries()) {
    if (!field.value) continue
    const [name, url, place, setup, score] = drills[field.value]
    const row = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = days[i] + ' · ' + place
    const copy = document.createElement('p')
    copy.textContent = setup
    const link = document.createElement('a')
    link.href = url
    link.textContent = name
    const blank = document.createElement('b')
    blank.textContent = score
    row.append(heading, copy, link, blank)
    schedule.append(row)
  }
}
function applyPlan() {
  const plan = plans[preset.selectedIndex]
  controls.forEach((control, i) => (control.value = plan[i] || ''))
  renderWeek()
}
preset.onchange = applyPlan
paper.onclick = () => window.print()
saveWeek.onclick = () => {
  const text = ['Practice Tee · Weekly golf practice plan']
  for (const [i, c] of controls.entries()) {
    if (!c.value) continue
    const [name, , place, setup, score] = drills[c.value]
    text.push('', days[i] + ' · ' + place + ' · ' + name, setup, score)
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text.join('\n')], { type: 'text/plain;charset=utf-8' }))
  a.download = 'practice-tee-week.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
copyWeek.onclick = async () => {
  const url = new URL(location.pathname, location.origin)
  url.hash = 'week=' + controls.map((c) => c.value || '-').join(',')
  try {
    await navigator.clipboard.writeText(url.href)
    message.textContent = 'Week link copied.'
  } catch {
    message.textContent = url.href
  }
}
function loadWeek() {
  const picks = location.hash.slice(6).split(',')
  if (
    !location.hash.startsWith('#week=') ||
    picks.length !== 7 ||
    !picks.every((v) => v === '-' || Object.hasOwn(drills, v))
  )
    return false
  controls.forEach((el, i) => (el.value = picks[i] === '-' ? '' : picks[i]))
  preset.selectedIndex = plans.length
  renderWeek()
  requestAnimationFrame(() => document.querySelector('#schedule').scrollIntoView())
  return true
}
if (!loadWeek()) applyPlan()
window.addEventListener('hashchange', loadWeek)
window.addEventListener('pageshow', renderWeek)
document.querySelector('.tally').hidden = false
