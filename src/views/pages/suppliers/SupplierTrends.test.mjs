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

test('deliveries count receipts through today and compare with the same elapsed days last month', () => {
  const trends = getSupplierTrends(suppliersSeed, '2026-12-24')
  assert.equal(trends.deliveries.length, 24)
  assert.deepEqual([0, 3, 4, 8, 18, 21, 23].map(index => trends.deliveries[index].value), [1, 1, 2, 3, 4, 5, 5])
  assert.equal(trends.previousDeliveries, 4)
  assert.equal(getSupplierTrends(suppliersSeed, '2026-12-23').previousDeliveries, 3)

  const s5Only = getSupplierTrends(suppliersSeed.filter(supplier => supplier.id === 's5'), '2026-12-28')
  assert.equal(s5Only.deliveries.at(-1).value, 2)
  const s1Only = getSupplierTrends(suppliersSeed.filter(supplier => supplier.id === 's1'), '2026-03-31')
  assert.deepEqual([s1Only.deliveries[0].value, s1Only.deliveries.at(-1).value], [0, 1])
  assert.equal(s1Only.previousDeliveries, 1)
  assert.equal(getSupplierTrends([], '2026-01-01').previousDeliveries, 0)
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
