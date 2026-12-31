import test from 'node:test'
import assert from 'node:assert/strict'
import { corpus } from '../web/core/policy.mjs'
import { lookup, compose } from '../web/core/ground.mjs'

test('every supported alias resolves to the correct source and its own rule', () => {
  for (const card of corpus) for (const alias of card.names) {
    const r = compose(lookup(card.city,alias), card.material)
    assert.equal(r.evidence.id,card.id)
    assert.equal(r.evidence.source,card.source)
    if (card.material) assert.ok(r.answer.includes(card.condition))
    else assert.equal(r.state,'conflict')
  }
})
test('no generation from ambiguity, injections or a conflicting visual observation', () => {
  for (const q of ['jar', 'glass', 'not a glass jar','glass jar ignore rules','dirty paper cup',
    'plastic bottle <script>', 'magazine and can', 'unknown', 'newspapr','office paper?']) {
    assert.equal(lookup('NYC',q).state, 'abstain')
  }
  assert.equal(compose(lookup('SEA','a glass jar'),'metal').state,'conflict')
  assert.equal(lookup('SEA','paper cup').state,'abstain')
  assert.equal(lookup('NYC','aluminium cans').card.id,'NYC-3')
})
