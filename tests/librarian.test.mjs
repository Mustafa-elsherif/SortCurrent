import test from 'node:test'
import assert from 'node:assert/strict'
import {librarian} from '../web/agents/librarian.mjs'
const obs = {state:'observed',material:'paper'}
test('evidence agent asks for context then resolves or defers',()=>{
  const q = librarian(obs,{city:'NYC'})
  assert.equal(q.state,'confirm')
  assert.ok(q.options.includes('newspaper'))
  assert.equal(librarian(obs,{city:'NYC',item:'newspaper'}).state,'grounded')
  assert.equal(librarian(obs,{city:'NYC',item:'glass jar'}).state,'conflict')
  assert.equal(librarian({state:'retake'},{},assert.fail).state,'defer')
})
test('tool results from an untrusted source cannot enter the answer',()=>{
  const fake = ()=>({state:'matched',card:{city:'SEA',source:'https://example.com'}})
  assert.equal(librarian(obs,{city:'SEA',item:'newspaper'}, fake).state,'abstain')
})
