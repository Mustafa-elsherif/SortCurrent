export const materials = Object.freeze(['cardboard','glass','metal','paper','plastic'])

function probabilities(raw,t) {
  if (raw.length !== materials.length || !Array.from(raw).every(Number.isFinite) ||
      !Number.isFinite(t) || t<=0) throw new TypeError('Invalid classifier output')
  const peak = Math.max(...raw)
  const z = Array.from(raw,n=>Math.exp((n-peak)/t))
  const sum = z.reduce((a,b)=>a+b,0)
  return z.map(x=>x/sum)
}

export function compareViews(first, second, temperature) {
  const a = probabilities(first,temperature), b = probabilities(second,temperature)
  const winner = p => p.indexOf(Math.max(...p))
  const shift = a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/2
  return { material:materials[winner(a)], confidence:Math.max(...a), distribution:a,
    shift, unstable:winner(a)!==winner(b) }
}

// Two bounded inference calls. The canonical view alone supplies the prediction.
export async function inspect({quality, classify, temperature, signal}) {
  const trace = ['Check visibility']
  if (!Number.isFinite(quality?.mean) || !Number.isFinite(quality?.spread) ||
      quality.spread < 9 || quality.mean < 16 || quality.mean > 242) {
    return {state:'retake',trace:[...trace,'Request a clearer photo']}
  }
  signal?.throwIfAborted()
  const a = await classify(false)
  trace.push('Classify original')
  signal?.throwIfAborted()
  const b = await classify(true)
  signal?.throwIfAborted()
  const result = compareViews(a,b,temperature)
  return {...result, state:'observed',trace:[...trace,result.unstable?'Flag a changed label':'Compare reflected view']}
}
