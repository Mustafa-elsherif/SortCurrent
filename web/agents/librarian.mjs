import { lookup, compose } from '../core/ground.mjs'
import { corpus } from '../core/policy.mjs'

export function librarian(observation, {city, item}, search=lookup) {
  const trace = ['Restrict to household rules for the chosen city']
  if (observation.state !== 'observed') return {state:'defer',trace}
  const options = corpus.filter(r=>r.city===city && r.material===observation.material)
    .flatMap(r=>r.names)
  if (!item?.trim()) {
    return {state:'confirm',options,trace:[...trace,'Request item context']}
  }
  const match = search(city,item)
  trace.push('Retrieve and check confirmed item')
  if (match.state !== 'matched') return {...match,options,trace:[...trace,'Withhold unsupported guidance']}
  if (match.card.city!==city || !corpus.includes(match.card) || !match.card.names.includes(match.key)) {
    return {state:'abstain',trace:[...trace,'Reject unverified source']}
  }
  const out = compose(match,observation.material)
  trace.push(out.state==='grounded'?'Cite '+out.evidence.id:'Request material review')
  return {...out,options,trace}
}
