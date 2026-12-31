import test from 'node:test'
import assert from 'node:assert/strict'
import {assess,reconsider} from '../web/agents/line.mjs'

test('a city or item correction invalidates the old citation without another photo',async()=>{
  let calls = 0
  const input = {quality:{mean:90,spread:40},temperature:1,
    classify:async()=>{calls++;return [0,0,0,7,0]}}
  const a = await assess(input,{city:'NYC',item:'paper cup'})
  const b = reconsider(a.observation,{city:'SEA',item:'paper cup'})
  assert.equal(calls,2)
  assert.equal(a.trace.length,3)
  assert.equal(a.decision.status,'reference')
  assert.equal(b.decision.status,'review')
  assert.ok(!b.guidance.evidence && !b.guidance.answer)
})
