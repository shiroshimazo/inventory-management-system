import assert from 'node:assert/strict'
import test from 'node:test'
import { clipRevealTransition, DEFAULT_CHART_ENTER_TRANSITION } from './animation.ts'

test('line reveal keeps the Studio spring curve and duration', () => {
  const reveal = clipRevealTransition({ type: 'spring', duration: 1.1, bounce: 0.6 })
  assert.equal(reveal.duration, 1.1)
  assert.equal(reveal.ease(0), 0)
  assert.ok(reveal.ease(0.2) > 1)
  assert.ok(reveal.ease(0.5) < 1)
  assert.equal(reveal.ease(1), 1)
  assert.deepEqual(clipRevealTransition(), DEFAULT_CHART_ENTER_TRANSITION)
})
