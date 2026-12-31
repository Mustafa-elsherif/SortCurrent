import { corpus } from './policy.mjs'

export const normalize = s => s.toLowerCase().replace(/\s+/g,' ').trim()
const terms = s => normalize(s).split(' ')
function gramSet(s) {
  const padded = '  ' + normalize(s) + '  '
  return new Set(Array.from({length: padded.length-2}, (_,i) => padded.slice(i, i+3)))
}

export function similarity(a,b) {
  const x = gramSet(a), y = gramSet(b)
  return 2 * [...x].filter(g => y.has(g)).length/(x.size + y.size)
}

export function retrieve(city, query, hybrid=true) {
  if (typeof query !== 'string' || query.length > 96 || !query.trim()) return []
  const docs = corpus.filter(r => r.city === city).map(card =>
    ({ card, words: terms(card.names.join(' ')) }))
  if (!docs.length) return []
  const avg = docs.reduce((s,d) => s+d.words.length,0) / docs.length
  const idf = new Map([...new Set(terms(query))].map(t => {
    const n = docs.filter(d => d.words.includes(t)).length
    return [t,Math.log(1+(docs.length-n+0.5)/(n+0.5))]
  }))
  return docs.map(({card, words}) => {
    let bm25 = 0
    for (const [word, weight] of idf) {
      const freq = words.filter(w => w===word).length
      bm25 += weight * freq*2.2/(freq+1.2*(0.25+0.75*words.length/avg))
    }
    const best = Math.max(...card.names.map(n=>similarity(query,n)))
    return {card, bm25, similarity: best, score: bm25 + (hybrid ? 4*best : 0)}
  }).filter(r => r.score>0).sort((a,b) => b.score-a.score)
}
