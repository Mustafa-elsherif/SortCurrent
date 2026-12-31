import test from 'node:test'
import assert from 'node:assert/strict'
import { retrieve } from '../web/core/search.mjs'

test('trigram ranking recovers typo candidates even when BM25 has no terms', () => {
  assert.equal(retrieve('SEA','newspapr',false).length, 0)
  assert.equal(retrieve('SEA','newspapr')[0].card.material, 'paper')
  assert.equal(retrieve('NYC','glass tumbler')[0].card.id, 'NYC-2')
})
test('unknown, oversized or empty requests have no retrieval fallback', () => {
  assert.deepEqual(retrieve('LA','glass jar'), [])
  assert.deepEqual(retrieve('NYC',' '), [])
  assert.deepEqual(retrieve('NYC','x'.repeat(97)), [])
})
