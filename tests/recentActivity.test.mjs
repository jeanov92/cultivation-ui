import assert from 'node:assert/strict'
import test from 'node:test'
import { recentActivity } from '../src/features/sessions/recentActivity.ts'

function session(id, date) {
  return { id, date, activity: 'Study ' + id, cultivation: 'Music', durationInMinutes: 25, notes: null }
}

test('distinguish empty history from future dates only', () => {
  assert.deepEqual(recentActivity([], '2026-12-31'), { entries: [], hasFuture: false })
  assert.deepEqual(recentActivity([session(1, '2027-01-01')], '2026-12-31'), {
    entries: [], hasFuture: true,
  })
})

test('take three sessions by local date then descending id without changing history', () => {
  const history = Object.freeze([
    session(8, '2026-12-31'), session(2, '2027-01-01'), session(9, '2026-11-30'),
    session(3, '2027-01-01'), session(5, '2027-01-02'),
  ])
  assert.deepEqual(recentActivity(history, '2027-01-01'), {
    entries: [history[3], history[1], history[0]], hasFuture: true,
  })
})

test('include repeated activities on different dates when the local day changes', () => {
  const first = session(1, '2028-02-29')
  const second = { ...first, id: 2, date: '2028-03-01', durationInMinutes: 75 }
  const history = [first, second]
  assert.deepEqual(recentActivity(history, first.date), { entries: [first], hasFuture: true })
  assert.deepEqual(recentActivity(history, second.date), { entries: [second, first], hasFuture: false })
})
