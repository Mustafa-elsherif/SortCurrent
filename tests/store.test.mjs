import test from 'node:test'
import assert from 'node:assert/strict'
import {journal} from '../stream/store.mjs'
const row=()=>({id:crypto.randomUUID(),material:'paper',confidence:0.4,unstable:true,status:'review',at:Date.now()})

test('deduplicate exact retries and preserve original on ID collision',t=>{
  const db=journal(':memory:');t.after(db.close)
  const a=row()
  assert.deepEqual(db.append(a),{seq:1,fresh:true})
  assert.deepEqual(db.append(a),{seq:1,fresh:false})
  assert.throws(()=>db.append({...a,material:'glass'}), RangeError)
  assert.equal(db.after(0)[0].material,'paper')
  assert.equal(db.append(row()).seq,2)
})
test('retention bounds and pages survive event reordering',t=>{
  const db=journal(':memory:',2);t.after(db.close)
  for(let i=0;i<4;i++) db.append({...row(),at:Date.now()-i*100})
  assert.deepEqual(db.after(0).map(r=>r.seq),[3,4])
  assert.throws(()=>db.after(-1))
  db.expire(Date.now()+86401000)
  assert.deepEqual(db.after(0),[])
})
