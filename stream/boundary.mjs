export function permit(req,port) {
  const host='127.0.0.1:'+port
  if(req.headers.host!==host) return false
  if(req.headers.origin && req.headers.origin!=='http://'+host) return false
  if(req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site'])) return false
  return req.method!=='POST' || (req.headers['content-type']==='application/json' &&
    req.headers['x-sortcurrent']==='1')
}

export function bucket(capacity=90, rate=20, clock=Date.now) {
  let left=capacity, last=clock()
  return ()=>{
    const now=clock()
    left=Math.min(capacity,left+Math.max(0,now-last)*rate/1000)
    last=now
    if(left<1)return false
    left--
    return true
  }
}

export async function readJSON(req) {
  if(Number(req.headers['content-length'])>1024) throw new TypeError('Limit')
  let n=0
  const parts=[]
  for await(const part of req) {
    n+=part.length
    if(n>1024) throw new TypeError('Limit')
    parts.push(part)
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'))
}
