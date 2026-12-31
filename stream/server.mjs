import {publish} from './static.mjs'
import {createServer} from 'node:http'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {journal} from './store.mjs'
import {subscribe,cursor} from './sse.mjs'
import {permit,bucket,readJSON} from './boundary.mjs'

export function createLine(file, serve=(req,res)=>res.writeHead(404).end()) {
  const db=journal(file), take=bucket(), peers=new Set()
  const cleanup=setInterval(()=>db.expire(),60000)
  const app=createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:5000},async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    if (!permit(req,app.address().port)) return res.writeHead(403).end()
    try {
      if (req.url==='/api/events' && req.method==='POST') {
        if(!take()) return res.writeHead(429).end()
        const receipt=db.append(await readJSON(req))
        for(const pump of peers) pump()
        return res.writeHead(receipt.fresh?201:200,{'Content-Type':'application/json'}).end(JSON.stringify(receipt))
      }
      if (req.url==='/api/stream' && req.method==='GET') {
        if(peers.size>=12) return res.writeHead(503).end()
        const last=cursor(req.headers['last-event-id'])
        res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'})
        res.flushHeaders()
        const pump=subscribe(db,res,last)
        peers.add(pump)
        res.once('close',()=>peers.delete(pump))
        return
      }
      if(req.method==='GET') return await serve(req,res)
      return res.writeHead(405).end()
    } catch(e) {
      if(res.headersSent) return res.destroy()
      const status=e instanceof RangeError?409:e instanceof TypeError || e instanceof SyntaxError?400:500
      return res.writeHead(status).end()
    }
  })
  app.on('close',()=>{clearInterval(cleanup);db.close()})
  app.maxConnections=48
  return app
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  process.umask(0o077)
  mkdirSync('private',{recursive:true})
  const app=createLine('private/line.sqlite', publish())
  const port=Number(process.env.PORT || 4380)
  app.listen(port,'127.0.0.1',()=>console.log('SortCurrent at http://127.0.0.1:'+app.address().port))
}
