import {$} from './desk.mjs'
import {localLine,deliver} from './core/bridge.mjs'

export function bridge(){
  if(!localLine(location.href))return ()=>{}
  $('station').hidden=false
  let events=null, generation=0
  const status=s=>{$('lineStatus').textContent=s}
  $('connect').onclick=()=>{
    generation++
    if(events){
      events.close()
      events=null
      status('Disconnected. Past journal entries remain until expiry.')
      $('connect').textContent='Connect locally'
    }else{
      events=new EventSource('/api/stream')
      $('connect').textContent='Disconnect'
      events.onopen=()=>status('Listening for local events')
      events.onerror=()=>status('Stream interrupted. Checking the local service…')
      events.onmessage=e=>{
        const row=JSON.parse(e.data)
        status('Local event '+row.seq+' · '+row.material+' · '+row.status)
      }
      events.addEventListener('gap',()=>{$('gap').hidden=false})
    }
  }
  window.addEventListener('pagehide',()=>{if(events)$('connect').click()})
  return async row=>{
    if(!events)return
    const before=generation
    const ok=await deliver(row)
    if(!ok && before===generation)status('A record failed to sync. Your review list is still available.')
  }
}
