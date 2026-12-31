import {readFileSync,writeFileSync} from 'node:fs'
import {compareViews} from '../web/agents/inspector.mjs'
import {priority,allocate} from '../web/agents/dispatcher.mjs'

const metrics=JSON.parse(readFileSync('web/metrics.json'))
const temp=metrics.runs.adapted_field.temperature
const data=readFileSync('research/predictions.csv','utf8').trim().split('\n').slice(1)
const cases=data.map(line=>{
  const [row,group,truth,...raw]=line.split(',')
  const obs=compareViews(raw.slice(0,5).map(Number),raw.slice(5).map(Number),temp)
  return {row,group,error:obs.material!==truth,risk:priority(obs),uncertainty:1-obs.confidence}
})
const errors=rows=>rows.filter(r=>r.error).length
function measure(rows, fraction) {
  const total=errors(rows), budget=Math.floor(rows.length*fraction)
  const {selected,deferred}=allocate(rows,budget)
  const baseline=[...rows].sort((a,b)=>b.uncertainty-a.uncertainty).slice(0,budget)
  return {fraction,budget,randomExpected:total*budget/rows.length,confidence:errors(baseline),
    shift:errors(selected),deferredErrors:errors(deferred),residual:errors(deferred)/deferred.length}
}
let seed=2309
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32}
const groups=Object.values(Object.groupBy(cases,c=>c.group))
const boot=Array.from({length:1000},()=>{
  const sample=groups.flatMap(()=>groups[Math.floor(rand()*groups.length)])
  const r=measure(sample,0.20)
  return (r.shift-r.confidence)/errors(sample)
}).sort((a,b)=>a-b)
const summary={total:cases.length, errors:errors(cases), groups:groups.length,
  pairedDeltaRecall95:[boot[24],boot[974]], budgets:[.05,.10,.15,.20,.25,.30,.40,.50].map(f=>measure(cases,f))}
console.log(summary.budgets[3],summary.pairedDeltaRecall95)
writeFileSync('web/queue.json',JSON.stringify(summary,null,2)+'\n')
