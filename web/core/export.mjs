const keys=['id','at','sampleId','material','confidence','unstable','status','rule','resolved']
export function exportLedger(entries){
  const cell=value=>{
    const s=String(value??'')
    if(!/^[a-zA-Z0-9.-]*$/.test(s)||/^[.-]/.test(s)) throw new TypeError('Unexpected export value')
    return s
  }
  return [keys.join(','), ...entries.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')+'\r\n'
}
