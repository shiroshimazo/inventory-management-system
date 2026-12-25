import { getPurchaseOrderToday } from '../purchase-orders/PurchaseOrdersData.ts'
import type { Supplier } from './SuppliersData.ts'

// Preview deliveries use day numbers relative to the start of this month (0 = last month-end).
const deliveries = [
  { supplierId: 's1', day: -26, cost: 1140 },
  { supplierId: 's2', day: -20, cost: 720 },
  { supplierId: 's3', day: -12, cost: 960 },
  { supplierId: 's4', day: -6, cost: 850 },
  { supplierId: 's5', day: 1, cost: 1300 },
  { supplierId: 's1', day: 5, cost: 1250 },
  { supplierId: 's2', day: 9, cost: 1335 },
  { supplierId: 's3', day: 19, cost: 1120 },
  { supplierId: 's4', day: 22, cost: 975 },
  { supplierId: 's5', day: 28, cost: 650 }
]

export function getSupplierTrends(suppliers: Supplier[], today = getPurchaseOrderToday()) {
  const [year, month, day] = today.split('-').map(Number)
  const previousMonthDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate()
  const ids = new Set(suppliers.map(supplier => supplier.id))
  const receipts = deliveries.filter(receipt => ids.has(receipt.supplierId))

  function activeCount(end: number) {
    const recent = receipts.filter(receipt => receipt.day > end - 30 && receipt.day <= end)
    return new Set(recent.map(receipt => receipt.supplierId)).size
  }

  function receiptsBetween(start: number, end: number) {
    return receipts.filter(receipt => receipt.day >= start && receipt.day <= end)
  }

  function purchases(start: number, end: number) {
    return receiptsBetween(start, end).reduce((sum, receipt) => sum + receipt.cost, 0)
  }

  const totals = [3, 3, 4, 5, 5, suppliers.length].map(value => ({ value }))
  const active = Array.from({ length: day }, (_, index) => ({ value: activeCount(index + 1) }))
  const spending = Array.from({ length: day }, (_, index) => ({ value: purchases(1, index + 1) }))
  const deliveryCounts = Array.from({ length: day }, (_, index) => ({ value: receiptsBetween(1, index + 1).length }))
  const previousStart = 1 - previousMonthDays
  const previousEnd = Math.min(0, day - previousMonthDays)
  return {
    totals,
    active,
    spending,
    deliveries: deliveryCounts,
    inactive: active.map(point => ({ value: suppliers.length - point.value })),
    previousActive: activeCount(0),
    previousSpending: purchases(previousStart, previousEnd),
    previousDeliveries: receiptsBetween(previousStart, previousEnd).length
  }
}
