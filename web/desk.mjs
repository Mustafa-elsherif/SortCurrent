import {decode,capture} from './core/frame.mjs'
import {classifier} from './core/inference.mjs'
import {inspect,materials} from './agents/inspector.mjs'

export const $ = id=>document.getElementById(id)
export const el = (tag,text)=>{
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  return node
}
export const pct=n=>(100*n).toFixed(1)+'%'
export function thumbnails(root,list,select){
  for(const sample of list) {
    const b=el('button'), img=el('img')
    img.src='samples/'+sample.id+'.jpg'
    img.alt=''
    img.loading='lazy'
    b.append(img,document.createTextNode(sample.title))
    b.onclick=()=>select(sample)
    root.append(b)
  }
}

export async function examine(source,signal) {
  const frame=capture(source)
  let params
  if(frame.quality.spread>=9 && frame.quality.mean>=16 && frame.quality.mean<=242) {
    params=await classifier(frame.pixels)
  }
  return inspect({quality:frame.quality,...params,signal})
}

export function desk(gallery,onResult=()=>{}) {
  const preview=$('preview'), zone=$('drop')
  let task
  function reset() {
    task?.abort()
    onResult(null)
    preview.width=preview.height=1
    preview.hidden=true
    $('scope').hidden=true
    $('empty').hidden=false
    $('scores').replaceChildren()
    $('result').textContent='Ready to inspect'
    $('message').textContent='Only five materials are supported. An unfamiliar object can still get a high score.'
  }

  async function read(blobOrSample) {
    reset()
    task=new AbortController()
    const {signal}=task
    $('result').textContent='Inspecting…'
    let photo
    const sample=blobOrSample instanceof Blob ? null : blobOrSample
    try {
      const blob=sample ? await (await fetch('samples/'+sample.id+'.jpg',{signal})).blob() : blobOrSample
      photo=await decode(blob)
      signal.throwIfAborted()
      const scale=Math.min(1,1100/Math.max(photo.width,photo.height))
      preview.width=Math.round(scale*photo.width)
      preview.height=Math.round(scale*photo.height)
      preview.getContext('2d').drawImage(photo,0,0,preview.width,preview.height)
      $('empty').hidden=true
      preview.hidden=false
      const obs=await examine(photo,signal)
      signal.throwIfAborted()
      if(obs.state==='retake') {
        $('result').textContent='Try another photo'
        $('message').textContent='Use even lighting and a visible object against a contrasting background.'
        return
      }
      $('result').textContent=obs.material[0].toUpperCase()+obs.material.slice(1)+' · '+pct(obs.confidence)
      $('message').textContent=obs.unstable?'The label changed when the photo was mirrored. Review it manually.':
        'Both views agree on the material. A score is not a guarantee.'
      const scores=materials.map((label,i)=>({label,value:obs.distribution[i]})).sort((a,b)=>b.value-a.value)
      for(const {label,value} of scores) {
        const row=el('div'),bar=el('progress')
        row.className='score'
        bar.value=value
        bar.setAttribute('aria-label',label)
        row.append(el('span',label),bar,el('strong',pct(value)))
        $('scores').append(row)
      }
      $('scope').hidden=false
      onResult(obs,sample)
    } catch(e) {
      if(signal.aborted)return
      $('result').textContent='Unable to inspect'
      $('message').textContent=(e instanceof RangeError || (e instanceof TypeError && e.message.startsWith('Choose'))) ?
        e.message : 'Check the photo format and reload the model on a supported browser.'
      if(!e.message.startsWith('Choose') && !(e instanceof RangeError))console.warn('Image or model processing failed')
    } finally {photo?.close()}
  }

  $('choose').onclick=()=>$('upload').click()
  $('clear').onclick=reset
  $('upload').onchange=ev=>{
    const blob=ev.target.files[0]
    if(blob)read(blob)
    ev.target.value=''
  }
  zone.ondragover=e=>{e.preventDefault();zone.classList.add('hover')}
  zone.ondragleave=()=>zone.classList.remove('hover')
  zone.ondrop=e=>{
    e.preventDefault()
    zone.classList.remove('hover')
    const file=e.dataTransfer.files[0]
    if(file)read(file)
  }
  const choose=s=>{
    location.hash='inspect'
    window.scrollTo(0,0)
    read(s)
  }
  thumbnails($('gallery'),gallery.slice(0,6),choose)
  thumbnails($('choices'),[...gallery.slice(0,5),gallery[10]],choose)
  return {read,reset}
}
