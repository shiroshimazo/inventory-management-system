import {
  Building02Icon,
  DeliveryTruck01Icon,
  Money01Icon,
  PackageReceiveIcon,
  UserMinus01Icon
} from '@hugeicons/core-free-icons'
import StatisticsGrid from '@/views/dashboards/statistics/StatisticsGrid'
import type { Statistic } from '@/views/dashboards/statistics/StatisticsData'
import { priceFormatter } from '../purchase-orders/PurchaseOrdersData'
import type { Supplier } from './SuppliersData'
import { getSupplierTrends } from './SupplierTrends'

export default function SuppliersSummary({ suppliers }: { suppliers: Supplier[] }) {
  const { totals, active, inactive, spending, deliveries, previousActive, previousSpending, previousDeliveries } =
    getSupplierTrends(suppliers)
  const previousTotal = totals.at(-2)!.value
  const summary: Statistic[] = [
    {
      label: 'Total suppliers',
      description: 'All suppliers, including those without recent deliveries.',
      value: suppliers.length,
      icon: Building02Icon,
      data: totals,
      comparison: { value: previousTotal, label: 'vs last month', interval: 'monthly' }
    },
    {
      label: 'Active suppliers',
      description: 'Suppliers with a delivery in the past 30 days.',
      value: active.at(-1)!.value,
      icon: DeliveryTruck01Icon,
      data: active,
      comparison: { value: previousActive, label: 'vs last month', interval: 'daily' }
    },
    {
      label: 'Inactive suppliers',
      description: 'Suppliers with no deliveries in the past 30 days.',
      value: inactive.at(-1)!.value,
      icon: UserMinus01Icon,
      data: inactive,
      comparison: { value: previousTotal - previousActive, label: 'vs last month', interval: 'daily' }
    },
    {
      label: 'Deliveries this month',
      description: 'Deliveries received since the start of this month.',
      value: deliveries.at(-1)!.value,
      icon: PackageReceiveIcon,
      data: deliveries,
      comparison: { value: previousDeliveries, label: 'vs same period last month', interval: 'daily' }
    },
    {
      label: 'Purchases this month',
      description: 'Cost of deliveries received since the start of this month.',
      value: spending.at(-1)!.value,
      icon: Money01Icon,
      data: spending,
      formatValue: priceFormatter.format,
      comparison: { value: previousSpending, label: 'vs same period last month', interval: 'daily' }
    }
  ]

  return <StatisticsGrid label='Supplier summary' statistics={summary} className='sm:grid-cols-2 xl:grid-cols-5' />
}
