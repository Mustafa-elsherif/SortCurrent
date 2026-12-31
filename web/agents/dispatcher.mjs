// Queue order is independent of the routing decision. A full queue never grants clearance.
export function priority(obs) {
  if (obs.state==='retake') return 1
  const p = (1-obs.confidence)+0.45*obs.shift+0.12*Number(obs.unstable)
  if (!Number.isFinite(p) || p < 0) throw new Error('Invalid priority')
  return p
}

export function dispatch(obs, guidance) {
  const trace = ['Check for an unresolved condition']
  const reasons = []
  if (obs.state!=='observed') reasons.push('Retake the photo')
  else {
    if (guidance.state!=='grounded') reasons.push('Item check required')
    if (obs.unstable) reasons.push('Views disagree')
    if (obs.confidence<0.80) reasons.push('Below the 80% review threshold')
  }
  const status = reasons.length ? 'review' : 'reference'
  const risk = priority(obs) + (guidance.state==='conflict' ? 2 : 0)
  return {status,risk,reasons,trace:[...trace,status==='review'?'Queue for human review':'Show advisory evidence']}
}

export function allocate(cases, budget) {
  if (!Number.isSafeInteger(budget) || budget<0) throw new RangeError('Invalid review budget')
  const sorted = cases.filter(c=>!c.resolved).sort((a,b)=>b.risk-a.risk)
  return { selected:sorted.slice(0,budget), deferred:sorted.slice(budget) }
}
