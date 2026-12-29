import { CURRENCY_SCALE } from '../../pages/purchase-orders/PurchaseOrdersData.ts'

export const months = ['This month', 'Last month'] as const
export type Month = (typeof months)[number]
const totals = { 'This month': 20000, 'Last month': 19000 }

function average(pesos: number, count: number) {
  return Math.round((pesos * CURRENCY_SCALE) / count) / CURRENCY_SCALE
}

function mockDay(day: number, month: Month) {
  const i = day + (month === 'Last month' ? 7 : 0)
  const currentSample = Math.max(
    10,
    Math.floor(
      180 + Math.sin(i / 4.77) * 38 + Math.cos(i / 1.7) * 24 + Math.sin(i / 0.61) * 14 + Math.cos(i / 0.31) * 8
    )
  )
  const previousSample = Math.max(
    10,
    Math.floor(
      198 +
        Math.sin((i + 17) / 4.77) * 41 +
        Math.cos((i + 7) / 1.7) * 24 +
        Math.sin((i + 3) / 0.61) * 14 +
        Math.cos((i + 11) / 0.31) * 8
    )
  )
  return {
    weight: currentSample + previousSample,
    targetOrderValue: month === 'This month' ? currentSample : previousSample
  }
}

function monthSales(date: Date, month: Month) {
  const monthIndex = date.getMonth() - (month === 'Last month' ? 1 : 0)
  const length = Math.min(date.getDate(), new Date(date.getFullYear(), monthIndex + 1, 0).getDate())
  const days = Array.from({ length }, (_, day) => mockDay(day, month))
  const sum = days.reduce((total, day) => total + day.weight, 0)
  let weight = 0
  let allocated = 0
  let orderCount = 0
  const daily = days.map((day, index) => {
    // Round cumulative shares so daily amounts add up to the displayed peso total.
    weight += day.weight
    const next = Math.round((totals[month] * weight) / sum)
    const revenue = next - allocated
    allocated = next
    // The revenue preview has no transactions. Estimate whole orders from the Studio sample.
    const orders = Math.max(1, Math.round(revenue / day.targetOrderValue))
    orderCount += orders
    return { revenue, averageOrderValue: average(revenue, orders), averageSales: average(allocated, index + 1) }
  })
  const summary = {
    revenue: allocated,
    averageOrderValue: average(allocated, orderCount),
    averageSales: average(allocated, length)
  }
  return { daily, summary }
}

export function getMonthlySales(today: string) {
  const date = new Date(today + 'T12:00:00')
  const current = monthSales(date, 'This month')
  const previous = monthSales(date, 'Last month')

  function comparison(metric: keyof typeof current.summary) {
    return {
      summary: { 'This month': current.summary[metric], 'Last month': previous.summary[metric] },
      data: current.daily.map((row, index) => ({
        date: new Date(date.getFullYear(), date.getMonth(), index + 1),
        day: index + 1,
        thisMonth: row[metric],
        lastMonth: previous.daily[index]?.[metric] ?? null
      }))
    }
  }

  return {
    revenue: comparison('revenue'),
    averageOrderValue: comparison('averageOrderValue'),
    averageSales: comparison('averageSales')
  }
}
