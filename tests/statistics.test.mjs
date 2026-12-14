import assert from 'node:assert/strict'
import test from 'node:test'
import { sessionStatistics, formatDuration } from '../src/features/statistics/statistics.ts'

test('Monday to Sunday crosses New Year and retains effective minutes by crop', () => {
  const data = [
    {date:'2026-12-27', effectiveByCultivation:{a:30}},
    {date:'2026-12-28', effectiveByCultivation:{a:75,b:45}},
    {date:'2027-01-01', effectiveByCultivation:{a:40}},
    {date:'2027-01-03', effectiveByCultivation:{a:90}},
  ]
  const {week} = sessionStatistics(data, '2027-01-01', id=>id)
  assert.equal(week.days[0].date,'2026-12-28')
  assert.equal(week.days[6].date,'2027-01-03')
  assert.deepEqual(week.days.map(d=>d.minutes),[120,0,0,0,40,0,0])
  assert.deepEqual([...week.totals],[['a',115],['b',45]])
})

test('missing and zero effective times remain distinct across leap day', () => {
  const {week} = sessionStatistics([{date:'2024-02-29',effectiveByCultivation:{a:0}}], '2024-03-01', id=>id)
  assert.equal(week.days[3].byCultivation.get('a'),0)
  assert.equal(week.days[2].byCultivation.has('a'),false)
})

test('display recorded time without rounding minutes', () => {
  assert.deepEqual([0, 5, 60, 75, 180].map(formatDuration), ['0 min', '5 min', '1 h', '1 h 15 min', '3 h'])
})
