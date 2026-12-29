import assert from 'node:assert/strict'
import test from 'node:test'
import { getMonthlySales } from './MonthlySalesData.ts'

test('Average Sales uses revenue through each day, including the first day of a new year', () => {
  const first = getMonthlySales('2026-01-01')
  assert.deepEqual(first.averageSales.data, first.revenue.data)
  assert.deepEqual(first.averageSales.summary, { 'This month': 20000, 'Last month': 19000 })

  const { revenue, averageSales } = getMonthlySales('2026-12-29')
  assert.equal(averageSales.data.length, 29)
  for (const key of ['thisMonth', 'lastMonth']) {
    let total = 0
    revenue.data.forEach((row, index) => {
      total += row[key]
      assert.equal(averageSales.data[index][key], Math.round((total * 100) / (index + 1)) / 100)
    })
    assert.equal(total, key === 'thisMonth' ? 20000 : 19000)
  }
  assert.deepEqual(averageSales.summary, { 'This month': 689.66, 'Last month': 655.17 })
})

test('Average Order Value divides daily and monthly revenue by their respective order counts', () => {
  const { averageOrderValue } = getMonthlySales('2026-12-29')
  // Day one has three current orders and four previous orders. The month totals are 112 and 101 orders.
  assert.equal(averageOrderValue.data[0].thisMonth, 218.67)
  assert.equal(averageOrderValue.data[0].lastMonth, 141.75)
  assert.deepEqual(averageOrderValue.summary, { 'This month': 178.57, 'Last month': 188.12 })
})

test('March comparisons stop at the last day of February, including leap day', () => {
  for (const [year, days] of [
    [2024, 29],
    [2026, 28]
  ]) {
    const sales = getMonthlySales(`${year}-03-31`)
    for (const { data } of Object.values(sales)) {
      assert.equal(data.length, 31)
      assert.ok(data[days - 1].lastMonth > 0)
      assert.ok(data.slice(days).every(row => row.lastMonth === null && row.thisMonth > 0))
    }
    assert.equal(sales.averageSales.summary['Last month'], Math.round(1900000 / days) / 100)
  }
})
