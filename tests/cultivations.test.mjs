import assert from 'node:assert/strict'
import test from 'node:test'
import { groupCultivations } from '../src/features/cultivations/selectors.ts'

test('empty history has no cards', () => {
  assert.deepEqual(groupCultivations([]), [])
})

test('group by exact name, preserve order and list each activity once', () => {
  const sessions = [
    { cultivation: 'oak', activity: 'A' },
    { cultivation: 'Oak', activity: 'A' },
    { cultivation: 'oak', activity: 'B' },
    { cultivation: 'oak', activity: 'A' },
    { cultivation: ' oak ', activity: 'A' },
    { cultivation: '__proto__', activity: '<&>' },
  ]
  assert.deepEqual(groupCultivations(sessions), [
    { name: 'oak', activities: ['A', 'B'] },
    { name: 'Oak', activities: ['A'] },
    { name: ' oak ', activities: ['A'] },
    { name: '__proto__', activities: ['<&>'] },
  ])
})
