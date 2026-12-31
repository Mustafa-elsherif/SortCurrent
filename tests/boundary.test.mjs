import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {permit,bucket,readJSON} from '../stream/boundary.mjs'

test('local browser boundary blocks rebinding, cross-site submissions and forms',()=>{
  const check=(h)=>permit({method:'POST',headers:{host:'127.0.0.1:4040','content-type':'application/json',
    'x-sortcurrent':'1',...h}},4040)
  assert.ok(check({}))
  for(const h of [{origin:'null'},{host:'wrong.invalid'},{'sec-fetch-site':'cross-site'},
    {'content-type':'text/plain'},{'x-sortcurrent':undefined}]) assert.ok(!check(h))
})
test('body limit also covers chunked transfer',async()=>{
  const req=Readable.from([Buffer.alloc(1000),Buffer.alloc(25)])
  req.headers={}
  await assert.rejects(readJSON(req))
})
test('burst capacity refills gradually',()=>{
  let n=0
  const take=bucket(2,1,()=>n)
  assert.deepEqual([take(),take(),take()],[true,true,false])
  n+=990;assert.equal(take(),false)
  n+=20;assert.equal(take(),true)
})
