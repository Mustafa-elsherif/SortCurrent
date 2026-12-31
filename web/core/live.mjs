// A pull loop drops intermediate frames when inference is busy.
// Only the current prediction is delivered, never a backlog of camera frames.
export function watchFrames(observe, display, interval=850) {
  let active=null, timer=null
  const running=()=>active!==null
  function stop(){
    active?.abort()
    active=null
    clearTimeout(timer)
  }
  async function next(handle){
    try {
      const obs=await observe(handle.signal)
      if(handle!==active)return
      display(obs)
      timer=setTimeout(()=>next(handle),interval)
    }catch{
      if(handle!==active)return
      stop()
      display({state:'unavailable'})
    }
  }
  function start(){
    if(running())return
    active=new AbortController()
    next(active)
  }
  return {start,stop,running}
}
