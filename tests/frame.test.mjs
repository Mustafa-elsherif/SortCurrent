import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {dimensions,features} from '../web/core/frame.mjs'

test('the gallery passes the byte-level gate, bad signatures and large headers do not',()=>{
  for(const {id} of JSON.parse(readFileSync('web/samples.json'))) {
    const bytes=Uint8Array.from(readFileSync('web/samples/'+id+'.jpg'))
    assert.ok(dimensions(bytes.buffer)[0]>100)
  }
  assert.throws(()=>dimensions(new TextEncoder().encode('<svg/>').buffer))
  const bytes=new ArrayBuffer(24)
  const view=new DataView(bytes)
  ;[0x89504e47,0x0d0a1a0a,13,0x49484452,65535,500].forEach((n,i)=>view.setUint32(i*4,n))
  assert.throws(()=>dimensions(bytes),RangeError)
})
test('browser tensor layout preserves channels and mirrors within each row',()=>{
  const raw=new Uint8Array(65536)
  raw[4*128]=255
  const f=features(raw)
  assert.equal(f.pixels(false)[128],1)
  assert.equal(f.pixels(true)[255],1)
  assert.equal(f.pixels(true)[16384+255],-1)
})
