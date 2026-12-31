export function cursor(header='0') {
  if (!/^\d{1,16}$/.test(header) || !Number.isSafeInteger(Number(header))) throw new TypeError('Bad cursor')
  return Number(header)
}

export function subscribe(db,res,start) {
  let last=start, blocked=false, closed=false
  function pump() {
    if (blocked || closed) return
    const rows=db.after(last,100)
    if (rows.length && rows[0].seq>last+1) {
      res.write('event: gap\ndata: '+JSON.stringify({next:rows[0].seq})+'\n\n')
    }
    for(const row of rows) {
      last=row.seq
      if (!res.write('id: '+last+'\ndata: '+JSON.stringify(row)+'\n\n')) {
        blocked=true
        res.once('drain',()=>{blocked=false; pump()})
        return
      }
    }
    if(rows.length===100) setImmediate(pump)
  }
  const ping=setInterval(()=>{if(!blocked) res.write(': keep-alive\n\n')},15000)
  res.once('close',()=>{closed=true;clearInterval(ping)})
  pump()
  return pump
}
