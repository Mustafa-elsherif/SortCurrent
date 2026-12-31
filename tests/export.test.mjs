import {exportLedger} from '../web/core/export.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
test('export contract omits free text and guards spreadsheet formula prefixes',()=>{
  const row={id:crypto.randomUUID(),material:'glass',confidence:0.9,rule:'NYC-1',extra:'secret'}
  assert.ok(!exportLedger([row]).includes('secret'))
  for(const rule of ['=1+1','-1','@A1','+12','|foo','A\nB','\t5','1,2']) {
    assert.throws(()=>exportLedger([{...row,rule}]))
  }
})
