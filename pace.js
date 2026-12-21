'use strict'
const paceField = id => document.getElementById(id)
const paceControls = ['minutes','rest','seconds'].map(paceField)
function estimate(){
  const [minutes,rest,seconds] = paceControls.map(el=>el.valueAsNumber)
  const usable = minutes-rest
  let balls = Math.floor(usable*60/seconds)
  let error = ''
  if (paceControls.some(el=>!el.validity.valid)) error='Use whole minutes (5–180), breaks (0–60 minutes) and seconds (15–180).'
  else if (usable<=0) error='Leave some time to hit balls after breaks.'
  else if (balls<15) error='Fewer than 15 shots fit. Try a shorter drill or allow more time.'
  const count = Math.min(120,balls)
  paceField('estimate').textContent=error||(balls>120?'More than 120 shots fit on paper. The planner covers one set of up to 120.':count+' balls · '+usable+' minutes hitting, '+rest+' minutes off.')
  paceField('apply').hidden=!!error
  paceField('apply').textContent=error?'Use estimate':'Plan '+count+' balls'
  return error?0:count
}
for(const el of paceControls) el.addEventListener('input',estimate)
paceField('apply').onclick=()=>{
  const count=estimate()
  if(!count)return
  paceField('balls').value=count
  paceField('make').click()
}
estimate()
