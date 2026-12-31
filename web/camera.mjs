import {$} from './desk.mjs'
import {captureSession,snapshot} from './core/camera.mjs'

export function camera(board) {
  const video=$('video'), button=$('camera')
  const session=captureSession(opts=>navigator.mediaDevices.getUserMedia(opts),video)
  let epoch=0
  function stop(){
    epoch++
    session.stop()
    video.hidden=true
    button.hidden=false
    $('cancel').hidden=$('snap').hidden=true
    $('choose').disabled=false
    $('preview').hidden=$('preview').width===1 || $('empty').hidden===false
  }
  button.onclick=async()=>{
    if(!navigator.mediaDevices?.getUserMedia){
      $('message').textContent='Camera access is unavailable. Choose an image file instead.'
      return
    }
    board.reset()
    const id=++epoch
    button.hidden=true
    $('choose').disabled=true
    $('cancel').hidden=false
    $('result').textContent='Waiting for camera permission'
    try {
      if(!await session.start())return
      video.hidden=false
      $('snap').hidden=false
      $('result').textContent='Frame one item, then capture'
    }catch{
      if(id!==epoch)return
      stop()
      $('result').textContent='Camera unavailable'
      $('message').textContent='Allow camera access in your browser or choose a photo instead.'
    }
  }
  $('snap').onclick=async()=>{
    const id=epoch
    try {
      const pending=snapshot(video)
      session.stop()
      const blob=await pending
      if(id!==epoch)return
      stop()
      await board.read(blob)
    }catch{
      stop()
      $('result').textContent='Try taking another photo'
    }
  }
  function cancel(){
    if(!button.hidden){return}
    stop()
    board.reset()
  }
  $('cancel').onclick=cancel
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
  for(const event of ['pagehide','hashchange'])window.addEventListener(event,cancel)
  for(const id of ['clear','choices','drop'])$(id).addEventListener(id==='drop'?'drop':'click',cancel,true)
}
