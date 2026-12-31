import test from 'node:test'
import assert from 'node:assert/strict'
import {player} from '../web/core/replay.mjs'
import {setImmediate as tick} from 'node:timers/promises'
test('cancellation discards stale inference and resumes at exactly the pending sample',async()=>{
  let state
  const pending=[], committed=[]
  const stream=player([1],i=>new Promise(r=>pending.push(()=>r(()=>committed.push(i)))),s=>{state=s})
  stream.play(); stream.play(); stream.pause(); stream.play()
  pending[0]();await tick()
  assert.deepEqual(committed,[])
  pending[1]();await tick()
  assert.deepEqual(committed,[1])
  assert.equal(state.running,false)
  assert.equal(state.cursor,1)
})
test('failures pause the playhead and preserve the sample for retry',async()=>{
  let state
  const stream=player([1],async()=>{throw Error('paused')},s=>{state=s})
  stream.play();await tick()
  assert.equal(state.running,false)
  assert.equal(state.cursor,0)
  assert.ok(state.error)
})
