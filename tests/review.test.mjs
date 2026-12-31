import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewBook} from '../web/core/review.mjs'
const data={observation:{material:'metal',confidence:0.8,unstable:false},guidance:{answer:'secret'},
  decision:{status:'review',risk:0.2}}
test('bounded review has reversible feedback without retaining photo or query content',()=>{
  const book=reviewBook(1)
  const entry=book.add(data,{id:10,privateText:'secret'})
  assert.ok(!JSON.stringify(entry).includes('secret'))
  assert.throws(()=>book.add(data))
  assert.throws(()=>book.set(entry.id,'<invalid>'))
  book.set(entry.id,'other')
  assert.equal(book.rows()[0].resolved,'other')
  book.set(entry.id,null)
  assert.equal(book.rows()[0].resolved,null)
  book.clear();assert.equal(book.rows().length,0)
})
