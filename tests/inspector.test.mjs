import test from 'node:test'
import assert from 'node:assert/strict'
import {compareViews,inspect} from '../web/agents/inspector.mjs'

test('unusable frames never spend inference budget', async()=>{
  const r = await inspect({quality:{mean:4,spread:1},classify:assert.fail})
  assert.equal(r.state,'retake')
})
test('a second view flags instability without changing the first label',async()=>{
  const classify = async mirror=>mirror?[0,0,6,1,0]:[9,0,0,1,0]
  const r = await inspect({quality:{mean:110,spread:50},classify,temperature:1})
  assert.equal(r.material,'cardboard')
  assert.ok(r.unstable && r.shift>0.9 && r.confidence>0.99)
  assert.throws(()=>compareViews([1],[2],0))
})
test('abort before a second view',async()=>{
  const c = new AbortController()
  const classify = async mirror=>{ assert.ok(!mirror); c.abort() }
  await assert.rejects(inspect({quality:{mean:50,spread:50},classify,signal:c.signal}),/abort/i)
})
