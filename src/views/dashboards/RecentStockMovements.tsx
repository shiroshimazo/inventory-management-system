import { useState } from 'react'
import { Search01Icon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { InventoryProduct, StockMovement } from '@/views/dashboards/InventoryMockData'

const RECENT_MOVEMENT_LIMIT = 8
const MAX_SEARCH_LENGTH = 100
const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'out', label: 'Stock-out' },
  { value: 'in', label: 'Stock-in' }
]
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Shanghai'
})

export default function RecentStockMovements({
  movements,
  products
}: {
  movements: StockMovement[]
  products: InventoryProduct[]
}) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const query = search.trim().toLowerCase()
  const recentMovements = [...movements]
    .sort((first, second) => second.occurredAt.localeCompare(first.occurredAt))
    .slice(0, RECENT_MOVEMENT_LIMIT)
    .map(movement => ({ movement, product: products.find(product => product.id === movement.productId) }))
    .filter(({ movement, product }) => {
      if (status !== 'all' && movement.type !== status) return false

      return [
        product?.name ?? 'Unknown product',
        product?.sku ?? movement.productId,
        movement.reference,
        movement.recordedBy
      ].some(value => value.toLowerCase().includes(query))
    })

  return (
    <Card className='borderline-surface min-w-0'>
      <CardHeader>
        <h2 className='text-base font-semibold'>Recent stock movements</h2>
        <CardDescription>Latest {RECENT_MOVEMENT_LIMIT} entries · Times UTC+08:00</CardDescription>
        <div className='filter-toolbar mt-3 flex items-center gap-2'>
          <div className='relative min-w-0 flex-1 sm:max-w-xs'>
            <HugeiconsIcon
              icon={Search01Icon}
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
              aria-hidden='true'
            />
            <Input
              aria-label='Search stock movements'
              inputMode='search'
              placeholder='Search movements'
              value={search}
              onChange={event => setSearch(event.target.value)}
              maxLength={MAX_SEARCH_LENGTH}
              className='h-11 pl-9'
            />
          </div>
          <Select items={statusOptions} value={status} onValueChange={value => setStatus(value ?? 'all')}>
            <SelectTrigger aria-label='Filter by status' className='min-h-11 shrink-0'>
              <span className='hidden sm:inline'>Status:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='borderline' alignItemWithTrigger={false}>
              {statusOptions.map(option => (
                <SelectItem key={option.value} value={option.value} className='min-h-11'>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <Table
          aria-label='Recent stock movements'
          tabIndex={0}
          className='focus-visible:outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2'
        >
          <TableHeader>
            <TableRow>
              {['Date', 'Product', 'Movement', 'Quantity', 'Reference', 'Recorded by'].map(label => (
                <TableHead key={label} scope='col' className={label === 'Quantity' ? 'text-right' : undefined}>
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentMovements.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className='text-muted-foreground py-8 text-center'>
                  {movements.length ? 'No matches. Change search or status.' : 'No stock movements yet.'}
                </TableCell>
              </TableRow>
            ) : (
              recentMovements.map(({ movement, product }) => (
                <TableRow key={movement.id}>
                  <TableCell>
                    <time dateTime={movement.occurredAt}>{dateFormatter.format(new Date(movement.occurredAt))}</time>
                  </TableCell>
                  <TableCell>
                    <p className='font-medium'>{product?.name ?? 'Unknown product'}</p>
                    <p className='text-muted-foreground text-xs'>{product?.sku ?? movement.productId}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={movement.type === 'in' ? 'success' : 'destructive'}>
                      {movement.type === 'in' ? 'Stock-in' : 'Stock-out'}
                    </Badge>
                  </TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>
                    {movement.type === 'in' ? '+' : '−'}
                    {movement.quantity}
                  </TableCell>
                  <TableCell>{movement.reference}</TableCell>
                  <TableCell>{movement.recordedBy}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
