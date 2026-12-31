import {materials} from '../web/agents/inspector.mjs'

const fields = ['id','material','confidence','unstable','status','at']
export function event(payload,now=Date.now()) {
  if (!payload || Object.getPrototypeOf(payload)!==Object.prototype ||
      Object.keys(payload).length!==fields.length || !fields.every(k=>Object.hasOwn(payload,k))) {
    throw new TypeError('Invalid event fields')
  }
  const {id,material,confidence,unstable,status,at}=payload
  if (typeof id!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)
      || !materials.includes(material) || typeof unstable!=='boolean'
      || !Number.isFinite(confidence) || confidence<0.2-1e-6 || confidence>1
      || !['review','reference'].includes(status) || !Number.isSafeInteger(at)
      || at < now-86400000 || at>now+60000
      || (status==='reference' && (unstable || confidence<0.8))) {
    throw new TypeError('Invalid event')
  }
  return {id,material,confidence,unstable,status,at}
}
