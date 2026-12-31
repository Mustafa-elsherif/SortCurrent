import {study} from './study.mjs'
import {bridge} from './bridge.mjs'
import {exportLedger} from './core/export.mjs'
import {queue} from './queue.mjs'
import {camera} from './camera.mjs'
import {advice} from './guidance.mjs'
import {desk} from './desk.mjs'
const $ = id=>document.getElementById(id)
const gallery = await fetch('samples.json').then(r=>r.json())
const photos=[
  ['ptuj','Ptuj, Slovenia','Radulf del Maresme','Plastic_bottles_for_recycling','Separated plastic bottles in a recycling facility'],
  ['jose','San Jose, California','Grendelkhan','Bales_of_PET_bottles_stacked','Bales of crushed PET bottles stacked outdoors']
]
let slide=0
$('next').onclick=()=>{
  slide=1-slide
  const [name,place,author,path,alt]=photos[slide]
  $('cover').src='media/'+name+'.jpg'
  $('cover').alt=alt
  $('location').textContent=place
  $('credit').textContent=author
  $('credit').href='https://commons.wikimedia.org/wiki/File:'+path+'.jpg'
  $('number').textContent='0'+(slide+1)+' / 02'
}

function route(){
  const id=location.hash.slice(1).split('/')[0]
  const page=['home','queue','inspect','study'].includes(id)?id:'home'
  for(const section of document.querySelectorAll('.page')) section.hidden=section.id!==page
  for(const link of document.querySelectorAll('nav a')){
    if(link.hash==='#'+page) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  $('main').focus({preventScroll:true})
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
route()
const reviews=queue(gallery,bridge())
const board=desk(gallery,advice(reviews.add))
camera(board)
$('download').onclick=()=>{
  const blob=new Blob([exportLedger(reviews.book.rows())],{type:'text/csv;charset=utf-8'})
  const url=URL.createObjectURL(blob)
  const link=document.createElement('a')
  link.href=url
  link.download='sortcurrent-review.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
study()
