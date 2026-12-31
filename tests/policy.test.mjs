import test from 'node:test'
import assert from 'node:assert/strict'
import { corpus } from '../web/core/policy.mjs'

test('a jurisdiction cannot assign two outcomes to one alias', () => {
  const keys = corpus.flatMap(r => r.names.map(name => r.city + name))
  assert.equal(new Set(keys).size, keys.length)
  assert.equal(new Set(corpus.map(r => r.id)).size, corpus.length)
  assert.ok(corpus.every(r => new URL(r.source).protocol === 'https:' && r.condition))
})

test('ordinary glassware cannot inherit the container rule', () => {
  const match = item => corpus.find(r => r.names.includes(item))
  assert.notEqual(match('drinking glass').stream, match('glass jar').stream)
  assert.equal(match('milk carton').material, null)
})

test('Seattle evidence stays inside the reviewed item families', () => {
  const sea = corpus.filter(c => c.city === 'SEA')
  assert.equal(sea.length,5)
  assert.ok(sea.every(c => new URL(c.source).hostname === 'www.seattle.gov'))
  assert.ok(!sea.some(c => c.names.includes('paper cup')))
})
