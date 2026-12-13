import assert from 'node:assert/strict'
import test from 'node:test'
import { readPreset, sessionShortcuts } from '../src/features/sessions/shortcuts.ts'

test('no shortcuts without sessions', () => {
  assert.deepEqual(sessionShortcuts([]), [])
})

test('keep four distinct pairs by date and then id without changing history', () => {
  const sessions = Object.freeze(['A', 'B', 'C', 'D', 'E', 'A'].map((activity, id) => ({
    id, activity, cultivation: 'Shared', date: id === 1 ? '2026-12-02' : '2026-12-01', notes: 'Private',
  })))
  assert.deepEqual(sessionShortcuts(sessions), ['B', 'A', 'E', 'D'].map((activity) => ({
    cultivation: 'Shared', activity,
  })))
})

test('preserve exact values and avoid separator collisions', () => {
  const pairs = [
    { cultivation: 'A | B', activity: 'C' },
    { cultivation: 'A', activity: 'B | C' },
    { cultivation: ' A ', activity: 'C' },
  ]
  assert.deepEqual(sessionShortcuts(pairs.map((pair, id) => ({
    ...pair, date: '2026-12-01', id,
  }))), pairs.toReversed())
})

test('only valid editable defaults cross the route boundary', () => {
  const pair = { cultivation: ' A ', activity: 'B' }
  assert.deepEqual(readPreset({ ...pair, id: 5, notes: 'Private' }), pair)
  for (const state of [undefined, null, 4, {}, { activity: 'A' }, { ...pair, activity: 3 },
    { ...pair, cultivation: ' ' }, { ...pair, activity: 'a'.repeat(256) }]) {
    assert.equal(readPreset(state), undefined)
  }
})
