import assert from 'node:assert/strict'
import test from 'node:test'
import { sessionStatistics, formatDuration } from '../src/features/statistics/statistics.ts'

function session(id, date, durationInMinutes = 30, cultivation = 'Music') {
  return { id, date, durationInMinutes, cultivation, activity: 'Study', notes: null }
}

test('Monday to Sunday includes New Year and groups exact names without double counting ids', () => {
  const history = Object.freeze([
    session(1, '2026-12-27'), session(2, '2026-12-28', 60),
    session(3, '2026-12-28', 15), session(4, '2026-12-28', 45, ' Music'),
    session(3, '2026-12-28', 15), session(5, '2027-01-01', 40), session(6, '2027-01-03'),
  ])
  const { week } = sessionStatistics(history, '2027-01-01')
  assert.equal(week.days[0].date, '2026-12-28')
  assert.equal(week.days[6].date, '2027-01-03')
  assert.deepEqual(week.days.map(day => day.minutes), [120, 0, 0, 0, 40, 0, 0])
  assert.deepEqual([...week.days[0].byCultivation], [['Music', 75], [' Music', 45]])
  assert.deepEqual([...week.totals], [['Music', 115], [' Music', 45]])
  assert.equal(week.minutes, 160)
  assert.equal(sessionStatistics(history, '2027-01-03').week.minutes, 190)
  assert.equal(sessionStatistics(history, '2027-01-04').week.minutes, 0)
})

test('invalid durations and future sessions do not extend the streak or weekly bars', () => {
  for (const history of [[], [session(1, '2026-12-10', 0), session(2, '2026-12-11')]]) {
    const { week, consistency } = sessionStatistics(history, '2026-12-10')
    assert.equal(week.minutes, 0)
    assert.equal(consistency.streak, 0)
    assert.equal(consistency.calendar.length, 14)
    assert.ok(consistency.calendar.every(day => !day.active))
  }
})

test('count distinct dates through leap day and allow the current day to finish', () => {
  const history = [
    session(1, '2028-02-26'), session(2, '2028-02-28'), session(3, '2028-02-29'),
    session(4, '2028-02-29', 5, 'Reading'), session(5, '2028-03-01'),
  ]
  const { consistency } = sessionStatistics(history, '2028-03-02')
  assert.equal(consistency.streak, 3)
  assert.deepEqual(consistency.calendar.slice(-4).map(day => day.active), [true, true, true, false])
  assert.equal(sessionStatistics(history, '2028-03-01').consistency.streak, 3)
  assert.equal(sessionStatistics(history, '2028-03-03').consistency.streak, 0)
})

test('streak continues beyond the visible calendar across daylight saving changes', () => {
  const history = Array.from({ length: 21 }, (_, i) => session(i, '2026-03-' + String(i + 1).padStart(2, '0')))
  const { consistency } = sessionStatistics(history, '2026-03-21')
  assert.equal(consistency.streak, 21)
  assert.equal(consistency.calendar[0].date, '2026-03-08')
  assert.equal(consistency.calendar.at(-1).date, '2026-03-21')
})

test('date, duration and cultivation edits and deletions replace previous contributions', () => {
  const history = [session(1, '2026-12-10', 10), session(2, '2026-12-11', 35)]
  const stats = () => sessionStatistics(history, '2026-12-11')
  assert.equal(stats().consistency.streak, 2)
  history[1] = session(2, '2026-12-10', 40, 'Reading')
  assert.equal(stats().week.minutes, 50)
  assert.equal(stats().consistency.streak, 1)
  history.pop()
  assert.deepEqual([...stats().week.totals], [['Music', 10]])
})

test('display recorded time without rounding minutes', () => {
  assert.deepEqual([0, 5, 60, 75, 180].map(formatDuration), ['0 min', '5 min', '1 h', '1 h 15 min', '3 h'])
})
