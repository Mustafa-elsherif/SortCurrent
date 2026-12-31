function bounds(width,height) {
  if(!width || !height || width>8192 || height>8192 || width*height>20_000_000)
    throw new RangeError('Use a photo up to 20 megapixels.')
  return [width,height]
}

export function dimensions(bytes) {
  const v = new DataView(bytes)
  if(v.byteLength>=24 && v.getUint32(0)===0x89504e47 && v.getUint32(4)===0x0d0a1a0a
    && v.getUint32(12)===0x49484452) return bounds(v.getUint32(16),v.getUint32(20))
  if(v.byteLength>4 && v.getUint16(0)===0xffd8) {
    let i=2
    while(i+9<v.byteLength && v.getUint8(i)===255) {
      if(v.getUint8(i+1)===255) { i++;continue }
      const marker=v.getUint8(i+1), len=v.getUint16(i+2)
      if(len<2 || marker===0xda || marker===0xd9) break
      if([0xc0,0xc1,0xc2].includes(marker) && len>=8) return bounds(v.getUint16(i+7),v.getUint16(i+5))
      i+=2+len
    }
  }
  throw new TypeError('Choose a standard JPEG or PNG photo.')
}

export async function decode(blob) {
  if(blob.size>10*1024*1024) throw new RangeError('Choose a photo under 10 MB.')
  dimensions(await blob.slice(0,512*1024).arrayBuffer())
  const bitmap=await createImageBitmap(blob)
  try {bounds(bitmap.width,bitmap.height)} catch(e){bitmap.close();throw e}
  return bitmap
}

export function features(rgba) {
  if(rgba.length!==4*128*128) throw new TypeError('Invalid frame')
  let sum=0, square=0
  for(let i=0;i<rgba.length;i+=4) {
    const y=rgba[i]*.299+rgba[i+1]*.587+rgba[i+2]*.114
    sum+=y
    square+=y*y
  }
  const mean=sum/16384
  function pixels(mirror) {
    const tensor=new Float32Array(3*16384)
    for(let p=0;p<16384;p++) {
      const src=4*(mirror?(p^127):p)
      for(let c=0;c<3;c++) tensor[c*16384+p]=rgba[src+c]/127.5-1
    }
    return tensor
  }
  return {quality:{mean,spread:Math.sqrt(Math.max(0,square/16384-mean**2))},pixels}
}

export function capture(source) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  ctx.fillStyle='white'
  ctx.fillRect(0,0,128,128)
  ctx.drawImage(source,0,0,128,128)
  return features(ctx.getImageData(0,0,128,128).data)
}
