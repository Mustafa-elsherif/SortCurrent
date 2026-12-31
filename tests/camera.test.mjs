import test from 'node:test'
import assert from 'node:assert/strict'
import {captureSession} from '../web/core/camera.mjs'

test('permission after navigation closes all tracks without attaching them',async()=>{
  let release,stopped=0
  const video={play:assert.fail}
  const session=captureSession(opts=>{
    assert.equal(opts.audio,false)
    return new Promise(r=>{release=r})
  },video)
  const req=session.start()
  session.stop()
  release({getTracks:()=>[{stop:()=>stopped++}]})
  assert.equal(await req,false)
  assert.equal(stopped,1)
  assert.equal(video.srcObject,null)
})
test('autoplay failure also clears the live stream',async()=>{
  let stopped=0
  const s=captureSession(async()=>({getTracks:()=>[{stop:()=>stopped++}]}),
    {play:async()=>{throw Error('No playback')}})
  await assert.rejects(s.start())
  assert.equal(stopped,1)
})
