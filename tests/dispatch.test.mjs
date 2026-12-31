import test from 'node:test'
import assert from 'node:assert/strict'
import {dispatch,allocate} from '../web/agents/dispatcher.mjs'
const calm = {state:'observed',confidence:0.95,shift:0.02,unstable:false}

test('unresolved cases remain deferred under overload',()=>{
  const a=dispatch(calm,{state:'confirm'}), b=dispatch(calm,{state:'conflict'})
  const cases=[a,b,{risk:4,resolved:true}]
  assert.deepEqual(allocate(cases,1),{selected:[b],deferred:[a]})
  assert.equal(a.status,'review')
  assert.equal(allocate(cases,0).selected.length,0)
  assert.throws(()=>allocate(cases,-1))
})
test('no straight-through route is available for unstable or uncertain cases',()=>{
  for (const obs of [{...calm,unstable:true},{...calm,confidence:0.4},{state:'retake'}]) {
    assert.equal(dispatch(obs,{state:'grounded'}).status,'review')
  }
  assert.equal(dispatch(calm,{state:'grounded'}).status,'reference')
})
