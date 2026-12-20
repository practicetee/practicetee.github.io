// Match WarmUp.steps in Dialed/WarmUpView.swift. The first-tee shots are additional.
const routines = {
  10: { blocks: [2, 6, 2, 0, 0, 0], balls: 12, place: 'Range only' },
  20: {
    blocks: [2, 8, 3, 0, 4, 3],
    balls: 15,
    place: 'Range and putting green',
  },
  30: {
    blocks: [3, 10, 3, 5, 5, 4],
    balls: 20,
    place: 'Range, chipping green and putting green',
  },
}
const settings = document.querySelector('#settings')
const tee = document.querySelector('#tee')
const arrival = document.querySelector('#arrival')
const timeline = document.querySelector('#timeline')
const steps = Array.from(document.querySelectorAll('#steps section'))
const jumpTime = document.querySelector('#jump-time')
const printTime = document.querySelector('#print-time')

function clockTime(minutes) {
  const day = (minutes + 1440) % 1440
  const hour = Math.floor(day / 60)
  return (
    (hour % 12 || 12) +
    ':' +
    String(day % 60).padStart(2, '0') +
    (hour < 12 ? ' AM' : ' PM') +
    (minutes < 0 ? ' (previous day)' : '')
  )
}

function updateTime() {
  const valid = /^([01]\d|2[0-3]):[0-5]\d$/.test(tee.value)
  timeline.hidden = jumpTime.hidden = !valid
  if (!valid) {
    arrival.textContent = 'Enter a tee time to see when to arrive.'
    return
  }
  const [hours, minutes] = tee.value.split(':').map(Number)
  const end = hours * 60 + minutes
  const length = Number(settings.querySelector(':checked[type=radio]').value)
  const plan = routines[length]
  const start = Number(document.querySelector('#checkin').value)
  const walk = Number(document.querySelector('#walk').value)
  const lead = length + start + walk
  let cursor = end - lead
  const time = document.createElement('b')
  time.textContent = clockTime(cursor)
  arrival.replaceChildren(
    'Arrive by ',
    time,
    lead + ' minutes before a ' + clockTime(end) + ' tee time.',
  )
  document.querySelector('#schedule-title').textContent =
    length + '-minute golf warm-up'
  document.querySelector('#gear').textContent =
    plan.place + ' · About ' + (plan.balls + 3) + ' range balls'
  document.querySelector('#balls').textContent = plan.balls
  steps[0].querySelector('p').textContent =
    'Allow ' + start + ' minutes to check in, get balls and reach the range.'
  steps[7].querySelector('p').textContent =
    'Allow ' + walk + ' minutes to get there and be ready for the starter.'
  const durations = [start, ...plan.blocks, walk, 0]
  steps.forEach((step, i) => {
    step.hidden = !durations[i] && i !== steps.length - 1
    step.querySelector('strong').textContent = clockTime(cursor)
    cursor += durations[i]
  })
}
settings.addEventListener('input', updateTime)
settings.addEventListener('change', updateTime)
window.addEventListener('pageshow', updateTime)
printTime.onclick = () => window.print()
updateTime()
settings.hidden = printTime.hidden = false
