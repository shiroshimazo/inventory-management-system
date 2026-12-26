import { createFileRoute } from '@tanstack/react-router'
import { Alert02Icon, ClipboardIcon, Money01Icon, PackageIcon, PackageRemoveIcon } from '@hugeicons/core-free-icons'
import { getSaleTotal, priceFormatter, seedSales } from '@/views/pages/sales/SalesData'
import { withMockStatisticsHistory } from '@/views/dashboards/statistics/StatisticsData'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'
import LowStockAlerts from '@/views/dashboards/widgets/LowStockAlerts'
import StockMovementChart from '@/views/dashboards/charts/StockMovementChart'
import RecentStockMovements from '@/views/dashboards/RecentStockMovements'
import {
  getInventorySummary,
  inventoryProducts,
  movementDates,
  purchaseOrders,
  stockMovements
} from '@/views/dashboards/InventoryMockData'

const summary = getInventorySummary(inventoryProducts, purchaseOrders)
const revenue = seedSales.reduce((total, sale) => total + getSaleTotal(sale), 0)
const statistics = withMockStatisticsHistory([
  {
    icon: Money01Icon,
    label: 'Revenue',
    description: 'Total value of all recorded sales.',
    value: revenue,
    formatValue: priceFormatter.format
  },
  {
    icon: PackageIcon,
    label: 'Total Products',
    description: 'Distinct products in the inventory snapshot.',
    value: summary.totalProducts
  },
  {
    icon: Alert02Icon,
    label: 'Low Stock Items',
    description: 'Products below their reorder level, including empty stock.',
    value: summary.lowStockItems,
    trend: 'down'
  },
  {
    icon: PackageRemoveIcon,
    label: 'Out of Stock',
    description: 'Products with no units left.',
    value: summary.outOfStock,
    trend: 'down'
  },
  {
    icon: ClipboardIcon,
    label: 'Pending Orders',
    description: 'Purchase orders awaiting completion.',
    value: summary.pendingPurchaseOrders
  }
])

function InventoryDashboard() {
  return (
    <section aria-labelledby='inventory-dashboard-title' className='dashboard-cards borderline min-w-0 space-y-6 p-4 sm:p-6'>
      <header className='space-y-1'>
        <h1 id='inventory-dashboard-title' className='text-3xl font-semibold'>
          Inventory dashboard
        </h1>
        <p className='text-muted-foreground text-sm'>
          Mock data · Inventory snapshot 10 Nov 2026 · Revenue from all sales
        </p>
      </header>
      <StatisticsGrid label='Inventory statistics' statistics={statistics} className='sm:grid-cols-2 xl:grid-cols-5' />
      <div className='grid items-stretch gap-6 xl:grid-cols-3'>
        <LowStockAlerts products={inventoryProducts} />
        <div className='min-w-0 xl:col-span-2'>
          <StockMovementChart movements={stockMovements} dates={movementDates} />
        </div>
      </div>
      <RecentStockMovements movements={stockMovements} products={inventoryProducts} />
    </section>
  )
}

export const Route = createFileRoute('/_pages/dashboard')({
  component: InventoryDashboard
})
