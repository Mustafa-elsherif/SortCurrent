import {publish} from '../stream/static.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('private paths, traversal and symbolic links have no public route',async t=>{
  const d=mkdtempSync(join(tmpdir(),'site-'))
  t.after(()=>rmSync(d,{recursive:true,force:true}))
  symlinkSync(join(process.cwd(),'LICENSE'),join(d,'leak.txt'))
  for(const url of ['/private/line.sqlite','/../.env','/%2e%2e/','/leak.txt','//example.com']) {
    const response={writeHead(status){assert.equal(status,404);return this},end(){this.sent=true}}
    await publish(d)({url},response)
    assert.ok(response.sent)
  }
})
