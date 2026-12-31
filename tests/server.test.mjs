import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createLine} from '../stream/server.mjs'

async function open(t) {
  const app=createLine(':memory:')
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(()=>{app.close(); app.closeAllConnections()})
  return 'http://127.0.0.1:'+app.address().port
}

test('live delivery, duplicate retry, conflict and reconnection', {timeout:5000},async t=>{
  const base=await open(t)
  const row={id:crypto.randomUUID(),material:'glass',confidence:0.61,unstable:false,status:'review',at:Date.now()}
  const post=async patch=>(await fetch(base+'/api/events',{method:'POST',
    headers:{'x-sortcurrent':'1','content-type':'application/json'},body:JSON.stringify({...row,...patch})})).status
  const live=async n=>(await fetch(base+'/api/stream',{headers:{'last-event-id':String(n)}})).body.getReader()
  const reader=await live(0)
  assert.equal(await post({}),201)
  const received=await reader.read()
  assert.match(new TextDecoder().decode(received.value),/id: 1/)
  await reader.cancel()
  assert.equal(await post({}),200)
  assert.equal(await post({confidence:0.75}),409)
  assert.equal(await post({id:crypto.randomUUID()}),201)
  const resumed=await live(1)
  assert.match(new TextDecoder().decode((await resumed.read()).value),/^id: 2/)
  await resumed.cancel()
})
test('API refuses foreign origins, non-JSON and bad cursors',async t=>{
  const base=await open(t)
  assert.equal((await fetch(base+'/api/stream',{headers:{Origin:'https://example.com'}})).status,403)
  assert.equal((await fetch(base+'/api/stream',{headers:{'last-event-id':'-10'}})).status,400)
  assert.equal((await fetch(base+'/api/events',{method:'POST',body:'x'})).status,403)
})
