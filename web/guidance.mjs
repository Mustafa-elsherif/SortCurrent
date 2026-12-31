import {$,el} from './desk.mjs'
import {reconsider} from './agents/line.mjs'
import {corpus} from './core/policy.mjs'

export function advice(enqueue) {
  let obs, current, sample
  function update() {
    if (!obs) return
    const city=$('city').value, item=$('item').value
    current=reconsider(obs,{city,item})
    const {guidance:g,decision:d,trace}=current
    const out=$('answer')
    out.className=d.status
    out.replaceChildren(el('strong',d.status==='review'?'Human check needed':'Household reference'))
    const message=g.answer || g.reason || 'Enter a specific item to retrieve a rule.'
    out.append(el('p',message))
    if (g.state==='confirm')out.append(el('p','Try '+g.options.slice(0,3).join(', ')+'.'))
    if (g.suggestion)out.append(el('p','Possible match · '+g.suggestion+'. Confirm the exact item.'))
    if (d.reasons.length)out.append(el('small',d.reasons.join(' · ')))
    if (g.evidence) {
      const a=el('a',(city==='NYC'?'NYC Sanitation':'Seattle Public Utilities')+' · '+g.evidence.id)
      a.href=g.evidence.source
      a.target='_blank'
      a.rel='noopener noreferrer'
      out.append(a)
    }
    $('trace').replaceChildren()
    trace.forEach((steps,i)=>{
      $('trace').append(el('strong',['Inspector','Librarian','Dispatcher'][i]),el('p',steps.join(' → ')))
    })
  }
  function options(){
    $('items').replaceChildren(...corpus.filter(c=>c.city===$('city').value)
      .flatMap(c=>c.names).map(n=>new Option(n,n)))
    update()
  }
  $('city').onchange=options
  $('item').oninput=update
  $('saveCase').hidden=!enqueue
  $('saveCase').onclick=()=>{
    if(!current || !enqueue)return
    if(!enqueue(current,sample)){$("saveCase").textContent="Review list full";return}
    $('saveCase').textContent='Added to review'
    $('saveCase').disabled=true
  }
  return (observation,example)=>{
    obs=observation
    sample=example
    current=null
    $('advice').hidden=!obs
    $('item').value=sample?.item??''
    $('saveCase').textContent='Add to review'
    $('saveCase').disabled=false
    $('answer').replaceChildren()
    $('trace').replaceChildren()
    options()
  }
}
