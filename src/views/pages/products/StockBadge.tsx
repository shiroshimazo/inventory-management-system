import { Badge } from '@/components/ui/badge'

const statusVariants = { 'Out of stock': 'destructive', 'Low stock': 'warning', 'In stock': 'success' } as const

export function StockBadge({ status }: { status: keyof typeof statusVariants }) {
  return <Badge variant={statusVariants[status]}>{status}</Badge>
}
