import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as tick} from 'node:timers/promises'
import {watchFrames} from '../web/core/live.mjs'
test('ignore overlapping start requests and drop canceled camera predictions',async()=>{
  const pending=[],seen=[]
  const live=watchFrames(signal=>new Promise(done=>pending.push({signal,done})),x=>seen.push(x))
  live.start();live.start()
  assert.equal(pending.length,1)
  live.stop()
  assert.ok(pending[0].signal.aborted)
  live.start()
  pending[0].done(1);pending[1].done(2)
  await tick()
  live.stop()
  assert.deepEqual(seen,[2])
})
test('a camera inference error closes the loop and signals the viewer',async()=>{
  const shown=[]
  const live=watchFrames(async()=>{throw Error('Camera failed')},r=>shown.push(r))
  live.start();await tick()
  assert.equal(live.running(),false)
  assert.deepEqual(shown,[{state:'unavailable'}])
})
