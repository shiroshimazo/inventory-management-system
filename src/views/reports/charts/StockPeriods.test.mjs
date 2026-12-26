import assert from 'node:assert/strict'
import test from 'node:test'
import { stockPeriods } from './StockPeriods.ts'

test('Day ends at today in Manila', () => {
  const midnight = Date.parse('2026-12-25T16:00:00Z')
  assert.equal(stockPeriods('Day', midnight - 1).at(-1).label, 'Dec 25')
  const days = stockPeriods('Day', midnight)
  assert.equal(days.length, 30)
  assert.equal(days[0].label, 'Nov 27')
  assert.deepEqual(days.slice(-7).map(day => day.label), [
    'Dec 20', 'Dec 21', 'Dec 22', 'Dec 23', 'Dec 24', 'Dec 25', 'Dec 26'
  ])
})

test('Week keeps Monday through Sunday together across New Year', () => {
  const weeks = stockPeriods('Week', Date.parse('2026-12-29T00:00:00Z'))
  assert.equal(weeks.length, 27)
  assert.equal(weeks[0].label, 'Jun 30 & Jul 01-05')
  assert.deepEqual(weeks.slice(-4).map(week => week.label), [
    'Dec 7-13', 'Dec 14-20', 'Dec 21-27', 'Dec 28-31 & Jan 01-03'
  ])
  assert.equal(weeks.at(-1).snapshot.getDate(), 29)
  assert.equal(weeks.at(-2).snapshot.getDate(), 27)
})

test('Week includes a single Sunday at the six-month cutoff', () => {
  const weeks = stockPeriods('Week', Date.parse('2026-12-27T00:00:00Z'))
  assert.equal(weeks[0].label, 'Jun 28')
  assert.equal(weeks[1].label, 'Jun 29-30 & Jul 01-05')
})

test('Month uses month-end snapshots including leap day', () => {
  const months = stockPeriods('Month', Date.parse('2024-12-31T00:00:00Z'))
  assert.deepEqual(months.map(month => month.label), [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ])
  assert.equal(months[1].snapshot.getDate(), 29)
})
