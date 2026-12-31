import {readdirSync,createReadStream} from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../web/',import.meta.url))
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.wasm':'application/wasm',
  '.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json',
  '.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.onnx':'application/octet-stream'}
export function publish(base=root) {
  const map=new Map()
  function index(dir,prefix) {
    for(const e of readdirSync(dir,{withFileTypes:true})) {
      if(e.name.startsWith('.') || e.isSymbolicLink())continue
      const file=resolve(dir,e.name), key=prefix+'/'+e.name, type=mime[extname(file)]
      if(e.isDirectory())index(file,key)
      else if(e.isFile() && type)map.set(key,{file,type})
    }
  }
  index(base,'')
  return async(req,res)=>{
    const path=req.url.split('?')[0]
    const asset=map.get(path==='/'?'/index.html':path)
    if(!asset)return res.writeHead(404).end()
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Permissions-Policy','camera=(self), microphone=(), geolocation=()')
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    res.writeHead(200,{'Content-Type':asset.type})
    await pipeline(createReadStream(asset.file),res)
  }
}
