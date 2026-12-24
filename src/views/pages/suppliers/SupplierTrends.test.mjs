import assert from 'node:assert/strict'
import test from 'node:test'
import { suppliersSeed } from './SuppliersData.ts'
import { getSupplierTrends } from './SupplierTrends.ts'

test('supplier trends compare counts at month-end and purchases over equal periods', () => {
  const trends = getSupplierTrends(suppliersSeed, '2026-12-24')
  assert.deepEqual(trends.totals.map(point => point.value), [3, 3, 4, 5, 5, 7])
  assert.equal(trends.active.length, 24)
  assert.equal(trends.inactive.at(-1).value, 2)
  assert.equal(trends.active.at(-1).value - trends.previousActive, 1)
  assert.equal(trends.spending.at(-1).value, 5980)
  assert.equal(trends.previousSpending, 3670)
  assert.equal(getSupplierTrends(suppliersSeed, '2026-12-23').previousSpending, 2820)
})

test('rolling activity expires after 30 days and excludes removed suppliers', () => {
  const trends = getSupplierTrends(suppliersSeed.filter(supplier => supplier.id === 's1'), '2026-03-31')
  assert.deepEqual(trends.active.slice(2, 5).map(point => point.value), [1, 0, 1])
  assert.deepEqual(trends.inactive.slice(2, 5).map(point => point.value), [0, 1, 0])
  assert.equal(trends.active.at(-1).value, 1)
  assert.equal(trends.spending.at(-1).value, 1250)
  assert.equal(trends.previousSpending, 1140)
  assert.equal(getSupplierTrends([], '2026-01-01').active[0].value, 0)
})
