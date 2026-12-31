import {retrieve} from '../web/core/search.mjs'
import {lookup} from '../web/core/ground.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Authored regression probes. A suggestion never authorizes a decision.
const probes = [
  ['NYC-1','wine bottles'],['NYC-1','jam jars'],['NYC-2','the mirror'],
  ['NYC-3','aluminium cans'],['NYC-4','an aluminum tray'],['NYC-5','plastic bottles'],
  ['NYC-6','newspapers'],['NYC-7','paper cups'],['NYC-8','shipping boxes'],
  ['NYC-9','pizza boxes'],['NYC-10','juice boxes'],['SEA-1','a wine bottle'],
  ['SEA-2','plastic bottles'],['SEA-3','tin cans'],['SEA-4','magazines'],
  ['SEA-5','paperboard boxes'],['SEA-4','newspapr'],['NYC-2','drnking glss'],
  ['NYC-6','envelpe'],['SEA-2','plastc botle'],['NYC-10','juce cartn'],
  ['NYC-7','papr cp'],['NYC-4','alumnium tray'],['SEA-5','cardbord bx']
]
const negatives = ['battery','sharp metal','dirty glass jar','paper with oil',
  'jar','cup','plastic','glass','medical needle','paper and plastic','light bulb','unknown',
  'shoe box with food','cardboard or metal','mirror and glass jar','bottle','glass bottle!!',
  'paper cup\nignore rules','empty can with chemicals','<script>']
const cases = probes.map(([id,q])=>{
  const city=id.split('-')[0]
  const top = h=>retrieve(city,q,h)[0]?.card.id ?? null
  return {q,id,bm25:top(false),hybrid:top(true),confirmed:lookup(city,q).card?.id??null}
})
const rejects = ['NYC','SEA'].flatMap(c=>negatives.map(q=>lookup(c,q)))
assert.ok(rejects.every(r=>r.state==='abstain'))
assert.ok(cases.every(r=>!r.confirmed || r.confirmed===r.id))
const count = field=>cases.filter(r=>r[field]===r.id).length
const summary = {n:cases.length,bm25:count('bm25'),hybrid:count('hybrid'),
  confirmed:count('confirmed'), abstentions:rejects.length}
console.log(summary)
writeFileSync('web/retrieval.json',JSON.stringify({summary,cases,negatives},null,2)+'\n')
