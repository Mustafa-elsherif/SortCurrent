import {$,el,pct} from './desk.mjs'
async function read(file) {
  const response=await fetch(file+'.json')
  if(!response.ok)throw new Error('Study not loaded')
  return response.json()
}

function bar(label,value,max=1,caption=pct(value)){
  const row=el('div'), head=el('div'), meter=el('progress')
  row.className='experiment'
  head.className='row'
  meter.max=max
  meter.value=value
  meter.setAttribute('aria-label',label)
  head.append(el('span',label),el('strong',caption))
  row.append(head,meter)
  return row
}

async function domains() {
  const {labels,runs}=await read('metrics')
  function draw(){
    const d=$('domain').value
    const adapted=runs['adapted_'+d].scaled
    $('accuracyTitle').textContent='Accuracy on '+adapted.n+' unseen photos'
    $('accuracy').replaceChildren(
      bar('Studio training only',runs['studio_'+d].raw.accuracy),
      bar('Studio → field fine-tune',adapted.accuracy),
      bar('Field training from scratch',runs['scratch_'+d].raw.accuracy))
    $('domainText').textContent=d==='field'?
      'Training from scratch led on this split. The inspection desk runs the fine-tuned model so you can explore its errors.':
      'Field adaptation reduced accuracy on controlled photos. A better result in one setting did not transfer back.'
    const tr=el('tr')
    tr.append(el('th','True ↓'))
    for(const label of labels)tr.append(el('th',label))
    const table=$('matrix')
    table.replaceChildren(el('caption','Rows are true labels. Columns are predictions.'),tr)
    adapted.confusion.forEach((values,i)=>{
      const row=el('tr')
      row.append(el('th',labels[i]))
      values.forEach((v,j)=>{
        const cell=el('td',v)
        if(i===j)cell.className='diagonal'
        row.append(cell)
      })
      table.append(row)
    })
  }
  $('domain').onchange=draw
  draw()
}
export function study(){
  domains().catch(()=>{$('domainText').textContent='Reload to retrieve the results.'})
}
