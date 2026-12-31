// Each request owns a generation. A late permission response must close its tracks.
export function captureSession(getStream,video) {
  let gen=0
  const close=stream=>stream?.getTracks().forEach(t=>t.stop())
  function stop(){
    gen++
    close(video.srcObject)
    video.srcObject=null
  }
  async function start() {
    stop()
    const own=gen
    const stream=await getStream({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
    if(own!==gen) {close(stream);return false}
    video.srcObject=stream
    try {await video.play()} catch(e) {if(own===gen)stop();throw e}
    return own===gen
  }
  return {start,stop}
}

export function snapshot(video) {
  if(!video.videoWidth || !video.videoHeight)throw new Error('No camera frame')
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1440/Math.max(video.videoWidth,video.videoHeight))
  canvas.width=Math.round(video.videoWidth*scale)
  canvas.height=Math.round(video.videoHeight*scale)
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height)
  return new Promise((resolve,reject)=>canvas.toBlob(
    blob=>blob ? resolve(blob) : reject(new Error('Capture failed')),'image/jpeg',0.94))
}
