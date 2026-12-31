import {materials} from '../agents/inspector.mjs'
export function reviewBook(limit=250) {
  const entries=new Map()
  return {
    add(result,sample){
      if(entries.size>=limit)throw new RangeError('Review list is full. Export or clear it first.')
      const {observation:o,decision:d,guidance:g}=result
      const record={id:crypto.randomUUID(),at:Date.now(),sampleId:sample?.id??null,
        material:o.material,confidence:o.confidence,unstable:o.unstable,
        status:d.status,risk:d.risk,rule:g.evidence?.id??null,resolved:null}
      entries.set(record.id,record)
      return record
    },
    set(id,label){
      if(!entries.has(id) || ![...materials,'other',null].includes(label))throw new TypeError('Invalid disposition')
      entries.get(id).resolved=label
    },
    rows:()=>Array.from(entries.values()),
    clear:()=>entries.clear()
  }
}
