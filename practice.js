// Setups from Dialed/Playbook.swift. The first game and warm-up at each
// stop live in the HTML so the default plan also works offline without JS.
const form = document.querySelector('#builder')
const select = document.querySelector('#skill')
const list = document.querySelector('ol')
const examples = Array.from(list.children)
const areas = {
  range: {
    label: 'range',
    skills: ['Approach shots', 'Driving', 'Iron accuracy'],
    games: [
      [
        'Three Flags',
        null,
        (n) =>
          `Finish ${Math.ceil(0.4 * n)} of ${n} shots on the target green, or within 15 yards of the flag if there’s no green.`,
      ],
      [
        'Fairway Finder',
        'Pick two signs or trees about 40 yards apart where your drives land. Hit drives in pairs. First grip down an inch, make a three-quarter swing and hold the finish. Then hit a normal drive.',
        (n) =>
          `Finish ${Math.ceil(0.45 * n)} of ${n} drives between the markers. Count both kinds.`,
      ],
      [
        'Aim Shift',
        'Hit 4 unscored iron shots at one flag. If most miss on one side, aim halfway to the opposite edge of the green, or 5 yards that way if there’s no green. If evenly split, keep aiming at the flag. Keep the same swing.',
        (n) =>
          `Finish ${Math.ceil(0.4 * n)} of the next ${n} shots on the green, or within 15 yards of the flag if there’s no green.`,
      ],
    ],
  },
  chip: {
    label: 'chipping',
    skills: ['Chip distance', 'Club selection', 'Chip contact'],
    games: [
      [
        'Chip to a Circle',
        null,
        (n) => `Land ${n / 2} of ${n} chips inside the circle.`,
      ],
      [
        'Three Clubs',
        'Stand on short grass 2 steps off the green, 15 to 20 yards from the hole. Cycle through an 8 iron, pitching wedge and sand wedge. Land the first just on the green, the second halfway and the third closer to the hole.',
        (n) =>
          `Finish ${Math.ceil(0.5 * n)} of ${n} chips within two putter lengths of the hole.`,
      ],
      [
        'Towel Landing',
        'Start 3 to 5 yards off the green, 15 to 20 yards from the hole. Lay a towel a yard onto the green on your line, or mark its corners with tees. Chip with a 9 iron or pitching wedge.',
        (n) =>
          `Land ${n / 2} of ${n} chips on the towel or inside the markers.`,
      ],
    ],
  },
  putt: {
    label: 'putting',
    skills: ['Short putts', 'Putting speed', 'Midrange putts'],
    games: [
      [
        'Round the Clock',
        null,
        (n) => `Hole ${Math.ceil(n / 2)} of ${n} putts over ${n / 5} rounds.`,
      ],
      [
        'Just Past',
        'Place a tee 18 inches past the hole. Putt once each from 10, 15, 20 and 25 feet on that line. Repeat in a different order each round.',
        (n) =>
          `Get ${n / 2} of ${n} putts in the hole or stopped between the hole and the tee.`,
      ],
      [
        '3-6-9',
        'Line up tees or markers 3, 6 and 9 feet from a hole. Putt once from each, nearest first. Move the markers to a different hole for each round.',
        (n) =>
          `Hole ${Math.ceil(0.47 * n)} of ${n} putts over ${n / 3} rounds.`,
      ],
    ],
  },
}

function build(minutes, selected, focus) {
  const [priority, index] = focus.split('-')
  // Reserve at least 8 minutes per stop. Give the chosen skill extra time.
  const base =
    priority === 'mix'
      ? Math.floor(minutes / selected.length)
      : Math.max(8, Math.round(minutes / (selected.length + 1)))
  return selected.map((area, i) => {
    const first = priority === area ? Number(index) : 0
    const extra = priority === area || (priority === 'mix' && i === 0)
    const duration = extra ? minutes - base * (selected.length - 1) : base
    const count = duration < 20 ? 1 : duration < 40 ? 2 : 3
    let remaining = duration
    const order = [first, ...[0, 1, 2].filter((j) => j !== first)]
    const steps = order.slice(0, count).map((game, k) => {
      const bonus =
        priority === area && !k && count > 1
          ? Math.min(4, Math.floor(duration / count) - 9)
          : 0
      const time = Math.ceil(remaining / (count - k)) + bonus
      remaining -= time
      const [name, setup, score] = areas[area].games[game]
      const unit = { range: [3, 2, 1], chip: [2, 3, 2], putt: [5, 4, 3] }[area][
        game
      ]
      const work = time - (k ? 0 : area === 'range' ? 4 : 2)
      const shots = Math.max(
        unit * 2,
        Math.round(
          (work * (area === 'putt' ? 1.8 : area === 'chip' ? 1.5 : 2) -
            (name === 'Aim Shift' ? 4 : 0)) /
            unit,
        ) * unit,
      )
      return { name, time, shots, setup, goal: score(shots) }
    })
    return { area, duration, steps }
  })
}

const scores = []
let renderedPlan
function render() {
  const selected = Array.from(
    form.querySelectorAll(':checked[name=area]'),
    (el) => el.value,
  )
  const previous = select.value
  if (select.dataset.areas !== selected.join()) {
    select.dataset.areas = selected.join()
    select.replaceChildren(new Option('Balanced practice', 'mix'))
    for (const key of selected) {
      areas[key].skills.forEach((label, i) =>
        select.add(new Option(label, key + '-' + i)),
      )
    }
    if (Array.from(select.options).some((option) => option.value === previous))
      select.value = previous
  }
  const minutes = Number(form.elements.minutes.value)
  const plan = build(minutes, selected, select.value)
  // Balanced and focused choices can produce exactly the same session.
  const signature = JSON.stringify(plan)
  if (renderedPlan === signature) return
  renderedPlan = signature
  scores.length = 0
  document.querySelector('#title').textContent =
    minutes + '-minute golf practice plan'
  document.querySelector('#summary').textContent = plan
    .map((stop) => stop.duration + ' min ' + areas[stop.area].label)
    .join(' · ')
  document.querySelector('#jump').textContent =
    'View my ' + minutes + '-minute plan'
  list.replaceChildren()
  for (const { area, steps } of plan) {
    steps.forEach(({ name, time, shots, setup, goal }, i) => {
      const row = examples[Object.keys(areas).indexOf(area)].cloneNode(true)
      row.dataset.shots = shots
      const title = row.querySelector('h3')
      title.firstChild.textContent = name + ' '
      title.lastChild.textContent = time + ' min'
      const [warmup, instructions] = row.querySelectorAll('p')
      if (i) warmup.remove()
      if (setup) instructions.textContent = setup
      row.querySelector('strong').textContent = 'Goal • ' + goal
      list.append(row)
    })
  }
}

form.onchange = (event) => {
  const notice = document.querySelector('#notice')
  if (!form.querySelector('[name=area]:checked')) {
    event.target.checked = true
    notice.textContent = 'Choose another area before removing this one.'
    return
  }
  notice.textContent = ''
  render()
}
render()
form.hidden = document.querySelector('#tools').hidden = false
document.querySelector('#print').onclick = () => window.print()

// Save a portable copy without a login, network request or clipboard access.
function savePlan() {
  const lines = [
    'Practice Tee',
    ...Array.from(
      document.querySelectorAll('#plan > h2, #plan > p'),
      (el) => el.textContent,
    ),
  ]
  Array.from(list.children).forEach((row, i) => {
    const [title, ...details] = row.children
    lines.push(
      '',
      i + 1 + '. ' + title.textContent,
      ...details.map((el) => el.textContent),
    )
    if (scores.length || session.open)
      lines.push(
        scores[i] == null
          ? 'Unscored'
          : 'Score ' + scores[i] + ' of ' + row.dataset.shots,
      )
  })
  saveText(
    'practice-tee-' + form.elements.minutes.value + '-min.txt',
    lines.join('\n'),
  )
}
document.querySelector('#save').onclick = savePlan

function saveText(filename, text) {
  const file = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

// Keep the complete walkthrough readable without JavaScript.
const chapters = [...document.querySelectorAll('.chapters section')]
const tourScreen = document.querySelector('#screen')
const shots = [...tourScreen.querySelectorAll('img')]
const caption = document.querySelector('.tour-label')
const names = ['Weekly plan', 'Trouble Side', 'Personal best', 'Progress']
let active = 0
const controls = chapters.map((chapter, index) => {
  const h = chapter.querySelector('h3')
  const text = chapter.querySelector('p')
  text.id = 'chapter-' + index
  const button = document.createElement('button')
  button.type = 'button'
  const full = document.createElement('span')
  full.textContent = h.textContent
  const brief = document.createElement('span')
  brief.textContent = ['Plan', 'Drill', 'Best', 'Progress'][index]
  button.append(full, brief)
  if (index === 2) {
    const meter = document.createElement('span')
    meter.className = 'target-meter'
    meter.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 10; i++) meter.append(document.createElement('i'))
    text.append(meter)
  }
  button.setAttribute('aria-controls', text.id + ' screen')
  h.replaceChildren(button)
  button.onclick = () => choose(index)
  button.onkeydown = (event) => {
    if (
      ![
        'ArrowDown',
        'ArrowUp',
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
      ].includes(event.key)
    )
      return
    event.preventDefault()
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 3
          : (index +
              (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : 3)) %
            4
    choose(next)
    controls[next].focus({ preventScroll: true })
  }
  return button
})
function choose(index) {
  active = index
  chapters.forEach((chapter, i) => {
    controls[i].setAttribute('aria-expanded', String(i === active))
    chapter.querySelector('p').hidden = shots[i].hidden = i !== active
  })
  caption.textContent = '0' + (index + 1) + ' / 04 · ' + names[index]
}
document.querySelector('.chapters').classList.add('ready')
choose(0)
let touch
tourScreen.addEventListener(
  'touchstart',
  (e) => {
    touch = e.touches.length === 1 ? e.touches[0] : null
  },
  { passive: true },
)
tourScreen.addEventListener('touchend', (e) => {
  if (!touch) return
  const dx = e.changedTouches[0].clientX - touch.clientX
  const dy = e.changedTouches[0].clientY - touch.clientY
  touch = null
  if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy))
    choose((active + (dx < 0 ? 1 : 3)) % 4)
})
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('entered')
          observer.unobserve(entry.target)
        }
    },
    { threshold: 0.12 },
  )
  observer.observe(document.querySelector('.viewer'))
}
// One optional score per set. Keep scores in this page only.
const session = document.querySelector('#session')
const step = document.querySelector('#step')
const start = document.querySelector('#start')
const back = document.querySelector('#back')
const next = document.querySelector('#next')
const download = document.querySelector('.download')
const nav = download.parentNode
// Keep one primary action on small screens, including when the session closes.
if ('IntersectionObserver' in window) {
  const showHeaderAction = new IntersectionObserver(
    ([entry]) => {
      nav.classList.toggle(
        'in-view',
        entry.isIntersecting && document.activeElement !== download,
      )
    },
    { rootMargin: '-80px 0px 0px', threshold: 0.5 },
  )
  showHeaderAction.observe(document.querySelector('.get-app .primary'))
}
let cursor = 0
// The header is inert inside a modal. Reuse its link on the final screen.
function restoreDownload() {
  if (download.parentNode !== nav) nav.append(download)
}
session.addEventListener('close', () => {
  if (!session.open) restoreDownload()
})

function showStep(index) {
  restoreDownload()
  session.classList.toggle('recap', index === list.children.length)
  cursor = index
  const rows = Array.from(list.children)
  const results = scores
  const row = rows[index]
  const heading = document.createElement('h2')
  heading.id = 'current'
  heading.setAttribute('aria-describedby', 'position')
  heading.tabIndex = -1
  step.replaceChildren(heading)
  document.querySelector('#position').textContent = row
    ? `Drill ${index + 1} of ${rows.length} · ${row.querySelector('span').textContent}`
    : 'Session summary'
  back.disabled = !index
  if (row) {
    back.textContent = 'Previous'
    heading.textContent = row.querySelector('h3').firstChild.textContent
    for (const el of row.querySelectorAll('p,strong'))
      step.append(el.cloneNode(true))
    const label = document.createElement('label')
    label.htmlFor = 'score'
    label.textContent = 'How many counted? (optional)'
    const score = document.createElement('select')
    score.id = label.htmlFor
    score.add(new Option('Skip score', ''))
    for (let n = 0; n <= Number(row.dataset.shots); n++) {
      score.add(new Option(`${n} of ${row.dataset.shots}`, n))
    }
    score.value = results[index] ?? ''
    score.onchange = () => {
      results[index] = score.value === '' ? null : Number(score.value)
    }
    step.append(label, score)
    next.textContent =
      index === rows.length - 1 ? 'Finish session' : 'Next drill'
  } else {
    showRecap(heading, rows, results)
  }
  if (!session.open) session.showModal()
  session.scrollTop = 0
  heading.focus({ preventScroll: true })
}

start.hidden = typeof session.showModal !== 'function'
start.onclick = () => showStep(0)
back.onclick = () => showStep(cursor - 1)
next.onclick = () =>
  cursor === list.children.length ? session.close() : showStep(cursor + 1)

// A wrapped sticky header can hide most of the page at accessibility sizes.
if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    document.documentElement.classList.toggle(
      'large-type',
      innerWidth < 20 * rem || innerHeight < 16 * rem,
    )
  }).observe(nav)
}

function showRecap(heading, rows, results) {
  heading.textContent = 'Today’s practice'
  const card = document.createElement('div')
  card.className = 'scorecard'
  rows.forEach((row, i) => {
    const line = document.createElement('div')
    line.textContent = row.querySelector('h3').firstChild.textContent
    const score = document.createElement('b')
    score.textContent =
      results[i] == null ? 'Unscored' : results[i] + ' / ' + row.dataset.shots
    line.append(score)
    card.append(line)
  })
  const proof = document.createElement('div')
  proof.className = 'proof'
  const prompt = document.createElement('strong')
  prompt.textContent = 'What will you beat next week?'
  const pitch = document.createElement('p')
  pitch.textContent =
    'Subscribe on iPhone for a weekly plan and a personal best to beat on each test.'
  const sample = document.createElement('div')
  sample.className = 'sample'
  const preview = document.createElement('img')
  preview.src = 'screenshots/web/04-know-where-you-stand.webp'
  preview.alt =
    'Example app result showing a best of 4 out of 10 for the Approach Test'
  sample.append(preview)
  const note = document.createElement('small')
  note.textContent = 'App example · Web scores don’t transfer.'
  proof.append(prompt, pitch, sample, note)
  const save = document.createElement('button')
  save.textContent = 'Save plan and scores'
  save.onclick = savePlan
  step.append(card, proof, download, save)
  next.textContent = 'Done'
  back.textContent = 'Edit score'
}
