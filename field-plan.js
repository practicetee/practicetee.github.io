'use strict'
const get = (id) => document.getElementById(id)
const week = !!get('days')
const drills = {
  warm: [
    'Warm up',
    'range',
    'Hit easy wedge or short-iron shots toward a nearby flag. Loosen up before keeping score.',
  ],
  strike: [
    'Hip to Hip',
    'range',
    'Use an 8-iron or pitching wedge. Swing your hands from hip height to hip height. Hold the finish for a second. Count crisp clicks that feel soft in your hands.',
    'Clean strikes',
  ],
  iron: [
    'Three Flags',
    'range',
    'Pick near, middle and far flags within wedge to mid-iron range. Change targets every shot. Count finishes on the chosen green, or within 15 yards of the flag if there’s no green.',
    'On target',
  ],
  tee: [
    'Fairway Finder',
    'range',
    'Pick two markers 40 yards apart at driving distance. Grip down an inch and make a three-quarter swing. Follow with a normal drive. Repeat in pairs. Count both kinds of drive between the markers.',
    'In play',
  ],
  chip: [
    'Chip to a Circle',
    'chip',
    'From short grass, chip with a wedge at a circle 6 feet across, 10 yards away. Mark it with tees. Count first bounces inside the circle.',
    'Landed inside',
  ],
  putt: [
    'Just Past',
    'green',
    'Put a tee 18 inches past the hole. Putt once from 10, 15, 20 and 25 feet in mixed order. Repeat for three rounds. Count makes and putts that stop between the hole and tee.',
    'Made or just past',
  ],
  short: [
    'Round the Clock',
    'green',
    'Putt once each from 3, 4, 5, 6 and 7 feet in order. Change sides twice for three lines in all. Count makes.',
    'Holed',
  ],
  gate: [
    'Two-book gate',
    'home',
    'Set a book half an inch beyond each end of your putter head. Putt to a coin on carpet 10 times from 4 feet and 10 from 6 feet. Count strokes that miss both books.',
    'Clean strokes',
  ],
}
const places = {
  range: 'Range',
  green: 'Putting green',
  chip: 'Chipping area',
  home: 'Home',
}
const selected = (s) => s.selectedOptions[0].text
function makeWeek() {
  const venues = [...document.querySelectorAll('.venues :checked')].map(
    (e) => e.value,
  )
  if (!venues.length) return { error: 'Choose at least one place to practice.' }
  const miss = get('miss').value
  const order = {
    tee: ['tee', 'putt', 'chip', 'iron', 'gate', 'short'],
    iron: ['iron', 'chip', 'putt', 'tee', 'gate', 'short'],
    chip: ['chip', 'putt', 'iron', 'gate', 'tee', 'short'],
    putt: ['putt', 'gate', 'chip', 'iron', 'short', 'tee'],
  }[miss].filter((k) => venues.includes(drills[k][1]))
  const days = Number(get('days').value)
  const blocks = Array.from({ length: days }, (_, i) => {
    const key = i === 3 ? order[0] : order[i % order.length]
    return [key, { short: 15, gate: 20 }[key] || 12]
  })
  const fallback =
    order[0] === miss
      ? ''
      : 'For ' +
        selected(get('miss')).toLowerCase() +
        ', you need a ' +
        places[drills[miss][1]].toLowerCase() +
        '. With your facilities, start with ' +
        drills[order[0]][0] +
        '. '
  const round = [
    'Count holes where you took three or more over par. Try to trim one next round.',
    'Mark each hole where your chosen miss cost a shot. Try to avoid one next round.',
    'Record how often your chosen miss costs a shot, even on rounds below 100.',
    'Play a baseline round. Mark each hole where your chosen miss costs a shot.',
  ][get('level').selectedIndex]
  return {
    title: days + ' practice ' + (days === 1 ? 'day' : 'days'),
    subtitle: selected(get('level')) + ' · ' + selected(get('miss')),
    note:
      fallback +
      'Start each day with easy swings or putts until loose. ' +
      round,
    blocks,
  }
}
function bucket() {
  const count = get('balls').valueAsNumber
  if (!Number.isInteger(count) || count < 15 || count > 120)
    return { error: 'Enter a whole number from 15 to 120.' }
  const warm = get('loose').checked
    ? 0
    : Math.min(10, Math.max(5, Math.round(count / 5)))
  const left = count - warm
  const strike =
    count === 30 && warm && get('shot').value === 'mix'
      ? 0
      : Math.round(left * 0.3)
  const tee = get('shot').value
  const drives =
    tee === 'iron'
      ? 0
      : Math.min(
          tee === 'tee' ? 36 : 24,
          2 * Math.round(((left - strike) * (tee === 'tee' ? 0.7 : 0.5)) / 2),
        )
  const blocks = [
    ['warm', warm],
    ['strike', strike],
    ['iron', left - strike - drives],
    ['tee', drives],
  ].filter((a) => a[1])
  return {
    title: count + ' balls',
    subtitle:
      selected(get('shot')) +
      (warm ? ' · Warm-up included' : ' · Already warm'),
    note: blocks
      .map(
        ([k, n]) =>
          n +
          ' ' +
          {
            warm: 'warm-up shots',
            strike: 'short swings',
            iron: 'approaches',
            tee: 'drives',
          }[k],
      )
      .join('  /  '),
    blocks,
  }
}
const ticket = get('ticket')
function node(parent, tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}
let active = ''
function render(plan) {
  active = JSON.stringify(plan)
  ticket.replaceChildren()
  node(
    ticket,
    'span',
    week ? 'Break 100  /  Practice Tee' : 'Range card  /  Practice Tee',
  ).className = 'kicker'
  node(ticket, 'h2', plan.title)
  node(ticket, 'strong', plan.subtitle)
  if (!week) {
    const rail = node(ticket, 'div', '')
    rail.className = 'ball-strip'
    rail.setAttribute('aria-hidden', 'true')
    plan.blocks.forEach(([key, n]) => {
      for (let j = 0; j < n; j++) node(rail, 'i', '').className = key
    })
  }
  node(ticket, 'p', plan.note)
  let start = 1
  plan.blocks.forEach(([key, n], i) => {
    const [name, venue, how, score] = drills[key]
    const row = node(ticket, 'section', '')
    const badge = week
      ? 'Day ' + (i + 1) + ' · ' + places[venue]
      : 'Balls ' + start + '–' + (start + n - 1)
    node(row, 'span', badge).className = week ? 'mark' : 'mark ' + key
    node(row, 'h3', name)
    node(row, 'p', how)
    start += n
    if (!score) return
    const label = node(row, 'label', score + ' / ' + n)
    const input = node(label, 'select', '')
    input.add(new Option('Unscored', ''))
    for (let k = 0; k <= n; k++)
      input.add(new Option(k + ' of ' + n, String(k)))
    const out = node(row, 'output', '___ / ' + n)
    out.setAttribute('aria-live', 'polite')
    input.onchange = () => {
      const v = input.value
      out.textContent =
        v === ''
          ? '___ / ' + n
          : v +
            ' / ' +
            n +
            (Number(v) === n
              ? ' · Every one! Match it next time.'
              : ' · Next time, try for ' + (Number(v) + 1) + '.')
      update()
    }
  })
  node(ticket, 'p', '').id = 'recap'
  node(ticket, 'small', 'practicetee.app').className = 'signature'
  update()
}
function update() {
  const scores = [...ticket.querySelectorAll('select')]
  const done = scores.filter((s) => s.value !== '').length
  get('recap').textContent =
    done === 0
      ? 'Leave any set you skip unscored.'
      : done === scores.length
        ? 'Card complete. Save it and compare the same drills next time.'
        : done + ' of ' + scores.length + ' sets scored. Save anytime.'
}
function build(move) {
  const plan = week ? makeWeek() : bucket()
  get('warning').textContent = plan.error || ''
  if (plan.error) {
    ;(week ? document.querySelector('.venues input') : get('balls')).focus()
    return
  }
  if (active !== JSON.stringify(plan)) {
    if (
      [...ticket.querySelectorAll('select')].some((s) => s.value !== '') &&
      !window.confirm('Replace your scored card? Cancel to save it first.')
    )
      return
    render(plan)
  }
  if (move) {
    ticket.focus({ preventScroll: true })
    ticket.scrollIntoView({ block: 'start' })
  }
}
get('make').onclick = () => build(true)
for (const btn of document.querySelectorAll('.sizes button'))
  btn.onclick = () => {
    get('balls').value = btn.textContent
    get('balls').focus()
  }
get('paper').onclick = () => window.print()
get('keep').onclick = () => {
  const copy = ticket.cloneNode(true)
  copy.querySelectorAll('select,.signature').forEach((el) => el.remove())
  const text = [...copy.querySelectorAll('span,h2,strong,p,h3,label,output')]
    .map((el) => el.textContent)
    .join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob(
      [text + '\n' + document.querySelector('link[rel=canonical]').href],
      { type: 'text/plain;charset=utf-8' },
    ),
  )
  link.download = week ? 'break-100-week.txt' : 'range-bucket.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
build(false)
get('builder').hidden = get('actions').hidden = false
