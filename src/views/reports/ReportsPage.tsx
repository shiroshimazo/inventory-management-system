import { useMemo } from 'react'

import { fruitProducts } from '@/views/pages/products/FruitProductsData'
import { seedSales } from '@/views/pages/sales/SalesData'
import { getPurchaseOrderToday, purchaseOrdersSeed } from '@/views/pages/purchase-orders/PurchaseOrdersData'
import {
  DEFAULT_DATE_PRESET,
  DEFAULT_REPORT_FILTERS,
  filterProducts,
  filterPurchaseOrders,
  filterSales,
  getDatePresetLabel,
  getInventorySummary,
  getPurchaseOrderSpendByStatus,
  getSalesSummary
} from '@/views/reports/ReportsData'
import ReportsSummary from '@/views/reports/ReportsSummary'
import MonthlySalesChart from '@/views/reports/charts/MonthlySalesChart'
import { getMonthlySales } from '@/views/reports/charts/MonthlySalesData'
import PopularProductChart from '@/views/reports/charts/PopularProductChart'
import { StackedBars } from '@/views/reports/charts/StackedBars'

const filteredSales = filterSales(seedSales, DEFAULT_REPORT_FILTERS)
const categoryProducts = filterProducts(fruitProducts, DEFAULT_REPORT_FILTERS.category)
const filteredOrders = filterPurchaseOrders(purchaseOrdersSeed, fruitProducts, DEFAULT_REPORT_FILTERS)
const salesSummary = getSalesSummary(filteredSales)
const inventorySummary = getInventorySummary(categoryProducts)
const poSpendCentavos = getPurchaseOrderSpendByStatus(filteredOrders).reduce(
  (total, row) => total + row.spendCentavos,
  0
)

export default function ReportsPage() {
  const today = getPurchaseOrderToday()
  const sales = useMemo(() => getMonthlySales(today), [today])

  return (
    <section aria-labelledby='reports-title' className='min-w-0 space-y-4'>
      <header className='space-y-1'>
        <h1 id='reports-title' className='text-xl font-semibold'>
          Reports
        </h1>
        <p className='text-muted-foreground text-sm'>Mock data · {getDatePresetLabel(DEFAULT_DATE_PRESET)}</p>
      </header>

      <ReportsSummary sales={salesSummary} inventory={inventorySummary} poSpendCentavos={poSpendCentavos} />

      <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[auto_1fr]'>
        <MonthlySalesChart title='Total Revenue' comparison={sales.revenue} />
        <StackedBars inventory={inventorySummary} productCount={categoryProducts.length} />
        <PopularProductChart />
      </div>

      <div className='grid auto-rows-fr grid-cols-1 gap-4 lg:grid-cols-2'>
        <MonthlySalesChart title='Average Order Value' comparison={sales.averageOrderValue} />
        <MonthlySalesChart title='Average Sales' comparison={sales.averageSales} />
      </div>
    </section>
  )
}
