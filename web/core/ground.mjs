import { normalize, retrieve } from './search.mjs'

const rewrite = new Map([
  ['aluminium','aluminum'],['cans','can'],['cups','cup'],['boxes','box'],
  ['jars','jar'],['bottles','bottle'],['magazines','magazine'],['newspapers','newspaper'],
  ['jelly','jam'],['sneaker','shoe'],['tins','tin']
])

export function canonical(text) {
  if (typeof text !== 'string' || text.length>96 || !/^[a-z -]+$/i.test(text)) return ''
  const s = normalize(text.replaceAll('-',' ')).replace(/^(an? |the )/,'')
  return s.split(' ').map(t=>rewrite.get(t) ?? t).join(' ')
}

export function lookup(city, query) {
  const key = canonical(query)
  const ranked = retrieve(city,key)
  const exact = ranked.find(r=>r.card.names.includes(key))
  if (!exact) {
    const suggestion = ranked[0]?.similarity >= 0.64 ? ranked[0].card.names[0] : null
    return { state:'abstain', suggestion, reason:'Confirm one supported item and city.' }
  }
  const {card} = exact
  return {state:'matched', card, key, rank:ranked.indexOf(exact)+1}
}

// Constrained generation can only compose a city, a confirmed alias and a single evidence record.
export function compose(match, material) {
  if (match.state !== 'matched') return match
  const {card,key,rank} = match
  const conflict = !card.material || material !== card.material
  const evidence = {source:card.source,id:card.id,checked:card.checked,rank}
  if (conflict) return { state:'conflict', evidence,
    reason: card.material ? 'The confirmed item and predicted material disagree.' : 'A composite item needs a separate check.' }
  return { state:'grounded', evidence, stream:card.stream,
    answer: card.city + ' household guide for ' + key + ' · ' + card.stream + '. ' + card.condition }
}
