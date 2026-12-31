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
  Promise.all([evaluateQueue(),evidence(),scale(),unknown()]).catch(()=>{$("budgetTitle").textContent="Some measurements are unavailable. Reload to try again."})
  domains().catch(()=>{$('domainText').textContent='Reload to retrieve the results.'})
}

async function evaluateQueue(){
  const {errors,budgets,pairedDeltaRecall95:ci}=await read('queue')
  const select=$('fraction')
  for(const [i,r] of budgets.entries())select.add(new Option(Math.round(100*r.fraction)+'% · '+r.budget+' photos',i))
  select.value='3'
  select.onchange=()=>{
    const r=budgets[Number(select.value)]
    $('budgetTitle').textContent='Errors caught out of '+errors
    $('comparison').replaceChildren(
      bar('Random selection',r.randomExpected,errors,r.randomExpected.toFixed(1)),
      bar('Lowest confidence',r.confidence,errors,r.confidence),
      bar('Confidence + view shift',r.shift,errors,r.shift))
    $('remaining').textContent=r.deferredErrors+' errors remain outside the combined queue. The error rate among unreviewed photos is '+pct(r.residual)+'.'
    $('interval').textContent=r.fraction===0.2?'The extra catch is inconclusive. The paired bootstrap interval for the recall difference spans '+(100*ci[0]).toFixed(1)+' to +'+(100*ci[1]).toFixed(1)+' percentage points.':'Review volume is a decision for operators. The benchmark is offline.'
  }
  select.onchange()
}

async function evidence(){
  const {summary:s,cases}=await read('retrieval')
  $('retrieval').replaceChildren(bar('BM25 only',s.bm25,s.n,s.bm25+' / '+s.n),
    bar('BM25 + trigrams',s.hybrid,s.n,s.hybrid+' / '+s.n))
  $('grounded').textContent=s.confirmed+' queries cleared the confirmation gate. The system withheld answers on all '+s.abstentions+' separate negative probes.'
  const select=$('probe')
  for(const [i,c] of cases.entries())select.add(new Option(c.id.split('-')[0]+' · '+c.q,i))
  select.value='16'
  select.onchange=()=>{
    const c=cases[Number(select.value)]
    $('probeResult').textContent='Expected '+c.id+' · BM25 '+(c.bm25??'no hit')+' · hybrid '+(c.hybrid??'no hit')+' · '+(c.confirmed?'alias confirmed':'confirmation required')
  }
  select.onchange()
}

async function scale(){
  const run=await read('benchmark')
  const fmt=n=>n.toLocaleString('en-US')
  $('scale').replaceChildren(bar('Two-minute cutoff',run.naiveOnTime,run.unique,fmt(run.naiveOnTime)),
    bar('Reconciled',run.unique,run.unique,fmt(run.unique)))
  $('runtime').textContent=fmt(run.late)+' late records recovered and '+fmt(run.retries)+' retries suppressed across '+fmt(run.windows)+' one-minute windows. The scan and aggregation took '+run.readSeconds+' seconds. This excludes inference and ingestion.'
}

async function unknown(){
  const stress=await read('unknown')
  const rows=Object.entries(stress)
  const total=k=>rows.reduce((n,[,r])=>n+r[k],0)
  $('failures').textContent=total('stableConfident')+' of '+total('scanned')+' out-of-scope photos received at least 80% confidence and a consistent label in both views. The five-class model cannot reliably detect unknown materials. Seven near matches were excluded before this check.'
  $('unknown').replaceChildren(...rows.map(([label,r])=>bar(label,r.stableConfident/r.scanned)))
}
