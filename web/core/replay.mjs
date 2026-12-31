// Pull one sample only after its predecessor has been processed. No timer backlog.
export function player(list,process,notify,delay=850) {
  let cursor=0, controller=null, timeout
  function state(error=''){
    notify({running:!!controller,cursor,count:list.length,error})
  }
  function pause(){
    clearTimeout(timeout)
    controller?.abort()
    controller=null
    state()
  }
  async function step(owner) {
    try {
      const commit=await process(list[cursor],owner.signal)
      if(owner!==controller)return
      commit()
      cursor++
      if(cursor===list.length)pause()
      else {
        state()
        timeout=setTimeout(()=>step(owner),delay)
      }
    }catch{
      if(owner!==controller)return
      controller=null
      state('Replay paused. Check the current photo and retry.')
    }
  }
  function play(){
    if(controller || !list.length)return
    if(cursor===list.length)cursor=0
    controller=new AbortController()
    state()
    step(controller)
  }
  return {play,pause,toggle:()=>controller?pause():play(),reset(){cursor=0;pause()}}
}
