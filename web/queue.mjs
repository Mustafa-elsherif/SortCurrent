import {$,el,pct,examine} from './desk.mjs'
import {decode} from './core/frame.mjs'
import {player} from './core/replay.mjs'
import {reviewBook} from './core/review.mjs'
import {reconsider} from './agents/line.mjs'
import {materials} from './agents/inspector.mjs'
import {allocate} from './agents/dispatcher.mjs'

export function queue(samples,publish=()=>{}) {
  const book=reviewBook()
  const find=id=>samples.find(s=>s.id===id)
  function render(){
    const rows=book.rows()
    const {selected,deferred}=allocate(rows,Number($('budget').value))
    const closed=rows.filter(r=>r.resolved)
    $('counter').textContent=String(rows.length-closed.length)
    $('summary').textContent=selected.length+' next · '+deferred.length+' waiting · '+closed.length+' reviewed'
    const output=$('cases'), filter=$('filter').value
    output.replaceChildren()
    const order={all:[...selected,...deferred,...closed],chosen:selected,waiting:deferred,closed}
    for(const r of order[filter]){
      const line=el('div'), photo=find(r.sampleId)
      line.className='case'
      const img=el('img')
      img.alt=''
      img.src=photo?'samples/'+photo.id+'.jpg':'media/mark.svg'
      const desc=el('div')
      desc.append(el('strong',photo?.title??'Private photo'),el('small',r.material+' · '+pct(r.confidence)))
      const kind=r.resolved?'Reviewed':selected.includes(r)?'Next up':'Waiting'
      const info=el('div')
      info.append(el('strong',kind),el('small',r.unstable?'Views disagree':r.rule??'No matched rule'))
      const label=el('label','Reviewer label'), pick=el('select')
      pick.dataset.key=r.id
      pick.add(new Option('Unreviewed',''))
      for(const item of [...materials,'other'])pick.add(new Option(item,item))
      pick.value=r.resolved??''
      pick.onchange=()=>{
        book.set(r.id,pick.value||null)
        render()
        const next=document.querySelector('[data-key="'+r.id+'"]')
        ;(next??$('filter')).focus()
      }
      label.append(pick)
      line.append(img,desc,info,label)
      output.append(line)
    }
    if(!output.children.length)output.append(el('p',rows.length?'No cases match this filter.':'Add an inspection or start the replay to compare cases.'))
  }
  function add(result,sample){
    if(book.rows().length>=250) {
      $('queueNote').textContent='List full. Export or clear the current 250 cases.'
      return false
    }
    const entry=book.add(result,sample)
    render()
    publish(entry)
    return true
  }
  const replay=player(samples,async(sample,signal)=>{
    const blob=await (await fetch('samples/'+sample.id+'.jpg',{signal})).blob()
    const bitmap=await decode(blob)
    try{
      const obs=await examine(bitmap,signal)
      if(obs.state!=='observed')throw Error('Unusable image')
      const result=reconsider(obs,{city:'NYC',item:sample.item})
      return ()=>{if(!add(result,sample))throw Error('List full')}
    } finally {bitmap.close()}
  },({running,cursor,count,error})=>{
    $('play').textContent=running?'Pause replay':cursor===count?'Replay again':cursor?'Resume replay':'Start replay'
    $('playbar').value=cursor
    $('playing').textContent=error||cursor+' of '+count+' images'+(running?' · processing':'')
  })
  $('play').onclick=replay.toggle
  $('budget').onchange=$('filter').onchange=render
  $('resetAll').onclick=()=>{
    if(book.rows().length && !window.confirm('Clear the entire review list, including corrections?'))return
    replay.reset()
    book.clear()
    $('queueNote').textContent='This tab’s review list is empty.'
    render()
  }
  window.addEventListener('hashchange',()=>{if(location.hash!=='#queue')replay.pause()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)replay.pause()})
  render()
  return {add,book}
}
