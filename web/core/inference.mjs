import * as ort from '../vendor/ort.wasm.min.mjs'

ort.env.wasm.numThreads = 1
ort.env.wasm.proxy = false
ort.env.wasm.wasmPaths = new URL('../vendor/', import.meta.url).href
let loading

async function load() {
  const read = async file=>{
    const response=await fetch(new URL('../'+file,import.meta.url))
    if(!response.ok) throw new Error('Asset unavailable')
    return response
  }
  const [art,metrics,buffer]=await Promise.all([
    read('artifact.json').then(r=>r.json()),read('metrics.json').then(r=>r.json()),
    read('material.onnx').then(r=>r.arrayBuffer())])
  const hash=await crypto.subtle.digest('SHA-256',buffer)
  const actual=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
  if(actual!==art.sha256) throw new Error('Model integrity check failed')
  const session=await ort.InferenceSession.create(new Uint8Array(buffer),{executionProviders:['wasm']})
  return {session,temperature:metrics.runs.adapted_field.temperature}
}

export async function classifier(pixels) {
  loading ??= load().catch(e=>{loading=undefined;throw e})
  const {session,temperature}=await loading
  return {temperature, classify:async mirror=>{
    const tensor=new ort.Tensor('float32',pixels(mirror),[1,3,128,128])
    try {
      const out=await session.run({pixels:tensor})
      const logits=Array.from(out.logits.data)
      out.logits.dispose()
      return logits
    } finally {tensor.dispose()}
  }}
}
