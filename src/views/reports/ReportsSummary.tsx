import type { InventorySummary, SalesSummary } from '@/views/reports/ReportsData'
import { formatCentavos, formatCount } from '@/views/reports/ReportsFormat'
import {
  Alert02Icon,
  ClipboardIcon,
  Invoice01Icon,
  PackageIcon,
  ShoppingCart01Icon
} from '@hugeicons/core-free-icons'
import { withMockStatisticsHistory } from '@/views/dashboards/statistics/StatisticsData'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'

export default function ReportsSummary({
  sales,
  inventory,
  poSpendCentavos
}: {
  sales: SalesSummary
  inventory: InventorySummary
  poSpendCentavos: number
}) {
  const statistics = withMockStatisticsHistory([
    {
      icon: ShoppingCart01Icon,
      label: 'Sales revenue',
      description: 'Revenue from sales matching the report filters.',
      value: sales.revenueCentavos,
      formatValue: formatCentavos
    },
    {
      icon: Invoice01Icon,
      label: 'Total Orders',
      description: 'Sales orders in the selected period. Each order counts once.',
      value: sales.orderCount,
      formatValue: formatCount
    },
    {
      icon: PackageIcon,
      label: 'Stock value',
      description: 'Stock quantity multiplied by catalog price, summed across products.',
      value: inventory.inventoryValueCentavos,
      formatValue: formatCentavos
    },
    {
      icon: Alert02Icon,
      label: 'Stock alerts',
      description: 'Products with units left below their reorder level.',
      value: inventory.lowStockCount,
      formatValue: formatCount,
      trend: 'down'
    },
    {
      icon: ClipboardIcon,
      label: 'PO spend',
      description: 'Value of matching purchase orders across all statuses.',
      value: poSpendCentavos,
      formatValue: formatCentavos
    }
  ])

  return <StatisticsGrid label='Report statistics' statistics={statistics} className='sm:grid-cols-2 xl:grid-cols-5' />
}
