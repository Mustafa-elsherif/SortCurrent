import {EventEmitter} from 'node:events'
import {subscribe,cursor} from '../stream/sse.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'

test('recover from slow readers without duplicating a sent record',t=>{
  const out=new EventEmitter(), wire=[]
  t.after(()=>out.emit('close'))
  out.write=s=>{wire.push(s);return wire.length!==2}
  const pump=subscribe({after:n=>[{seq:7},{seq:8}].filter(r=>r.seq>n)},out,3)
  pump()
  assert.equal(wire.length,2)
  assert.match(wire[0],/event: gap/)
  out.emit('drain')
  assert.equal(wire.length,3)
  assert.match(wire[2],/id: 8/)
})
test('cursor validation',()=>{
  for (const h of ['-1','3.14','x','9007199254740992']) assert.throws(()=>cursor(h))
  assert.equal(cursor('7'),7)
})
