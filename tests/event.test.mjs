import test from 'node:test'
import assert from 'node:assert/strict'
import {event} from '../stream/event.mjs'

test('reject raw media, identifiers, implausible times and risky references',()=>{
  const ok={id:crypto.randomUUID(),material:'glass',confidence:0.9,unstable:false,status:'reference',at:Date.now()}
  assert.deepEqual(event(ok),ok)
  for(const patch of [{image:'photo'},{filename:'private.jpg'},{id:'email'},{confidence:NaN},
    {confidence:0.72},{unstable:true},{at:0},{at:Date.now()+70000},{status:'approved'}]) {
    assert.throws(()=>event({...ok,...patch}))
  }
  assert.throws(()=>event(null))
})
