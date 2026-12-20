'use strict'
const field = (name) => document.getElementById('first-' + name)
const club = field('club'),
  a = field('a'),
  b = field('b')
const paper = document.getElementById('paper-card')
for (const select of [a, b]) {
  for (let n = 0; n <= 5; n++) select.add(new Option(n + ' of 5', String(n)))
}
function render() {
  const total = a.value && b.value ? Number(a.value) + Number(b.value) : null
  const message =
    total === null
      ? a.value || b.value
        ? 'Score the other set to see your total.'
        : 'Leave any set you didn’t count unscored.'
      : total +
        ' of 10 clean hits. ' +
        (total === 10
          ? 'All ten! Try to match that next time.'
          : 'Next time, aim for ' + (total + 1) + ' with the same club.')
  field('result').textContent = message
  const lines = [
    'Club · ' + club.value,
    'Balls 6–10 · ' + (a.value || '___') + ' / 5',
    'Balls 11–15 · ' + (b.value || '___') + ' / 5',
    'Total · ' + (total ?? '___') + ' / 10',
  ]
  Array.from(paper.children).forEach((el, i) => (el.textContent = lines[i]))
  return [...lines, message].join('\n')
}
field('fields').addEventListener('change', render)
window.addEventListener('pageshow', render)
field('print').onclick = () => {
  render()
  window.print()
}
field('save').onclick = () => {
  const text = [
    'Practice Tee · First range visit',
    render(),
    ...Array.from(
      document.querySelectorAll('.instructions section'),
      (s) => s.innerText,
    ),
    document.querySelector('link[rel=canonical]').href,
  ].join('\n\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([text], { type: 'text/plain;charset=utf-8' }),
  )
  link.download = 'practice-tee-first-range.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
render()
field('fields').hidden = false
