import {localLine,deliver} from '../web/core/bridge.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
test('no workstation integration for public or lookalike sites',()=>{
  assert.ok(localLine('http://127.0.0.1:4380/#queue'))
  assert.ok(!localLine('https://mustafa-elsherif.github.io/SortCurrent/'))
  assert.ok(!localLine('http://127.0.0.1.invalid/'))
})
test('timeout retry keeps ID, excludes identifiers and instructions and never follows redirects',async()=>{
  const copies=[]
  const ok=await deliver({id:'safe',resolved:'private',photo:'private',item:'private',sampleId:50},async(url,opts)=>{
    assert.equal(opts.redirect,'error')
    copies.push(opts.body)
    if(copies.length===1)throw Error('timeout')
    return {ok:true}
  })
  assert.equal(ok,true)
  assert.deepEqual(copies,['{"id":"safe"}','{"id":"safe"}'])
})
