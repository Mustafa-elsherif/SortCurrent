export function localLine(url) {
  const origin=new URL(url)
  return origin.protocol==='http:' && origin.hostname==='127.0.0.1' && origin.pathname==='/'
}

export function envelope(row) {
  const {id,material,confidence,unstable,status,at}=row
  return {id,material,confidence,unstable,status,at}
}

export async function deliver(row, send=fetch) {
  const body=JSON.stringify(envelope(row))
  for(let i=0;i<2;i++){
    try {
      const response=await send('/api/events',{method:'POST',body,
        headers:{'Content-Type':'application/json','X-SortCurrent':'1'},
        mode:'same-origin',redirect:'error',signal:AbortSignal.timeout(4000)})
      if(response.ok)return true
      if(response.status<500)return false
    }catch{ /* One retry uses the original idempotency key. */ }
  }
  return false
}
