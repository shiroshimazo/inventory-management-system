import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { BoxesIcon } from '@hugeicons/core-free-icons'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { HugeiconsIcon } from '@/components/ui/hugeicons'
import type { InventorySummary } from '@/views/reports/ReportsData'
import { formatCount } from '@/views/reports/ReportsFormat'
import { stockPeriods, type Period } from './StockPeriods'

/* ══ Stacked bars ═════════════════════════════════════════
   Adapted from Bencho (MIT, bencho.dev/licence).
   A stack of available products for every snapshot, and under
   the baseline the few that were out of stock.

   ── RUN ALONG IT ────────────────────────────────────────
   The column under the pointer gets a ring round its whole stack,
   the rest step back (their colour mixed toward the slab, never
   faded), and one tooltip glides beside it on a spring with the
   date, the total and what made it up.

   ── DAY / WEEK / MONTH ──────────────────────────────────
   Swaps the dataset; every segment eases to its new height and
   offset a beat after its left neighbour. The same transition
   grows the bars out of the baseline the first time the card is
   seen. */

type StockProps = { inventory: InventorySummary; productCount: number }
const statuses = ['In stock', 'Low stock', 'Out of stock'] as const
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const barGap = 3
const densestBars = 30 // Day; Week and Month reuse its bar width
const plotHeight = 112
const segmentGap = 2
const lift = 2 // air between the baseline and the bars either side of it
const tipWidth = 150
const spring = { type: 'spring' as const, stiffness: 380, damping: 39 }

/* a small seeded generator: the same chart on every load */
function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeStockBars(period: Period, { inventory, productCount }: StockProps, now: number) {
  const dates = stockPeriods(period, now)
  return dates.map((date, index) => {
    const historical = index < dates.length - 1
    const random = mulberry(Number(format(date.snapshot, 'yyyyMMdd')))
    const out = historical ? Math.floor(random() * (inventory.outOfStockCount + 2)) : inventory.outOfStockCount
    const outCount = Math.min(productCount, out)
    const available = productCount - outCount
    const low = historical ? Math.floor(random() * (inventory.lowStockCount + 3)) : inventory.lowStockCount
    const lowCount = Math.min(available, low)
    return {
      ...date,
      counts: [available - lowCount, lowCount, outCount]
    }
  })
}

type StockBars = ReturnType<typeof makeStockBars>

function StockPlot({ bars, productCount }: { bars: StockBars; productCount: number }) {
  const plot = useRef<HTMLDivElement>(null)
  /* grow in once, the first time the card is on screen */
  const seen = useInView(plot, { once: true, amount: 0.3 })
  const reduced = useReducedMotion()
  const [at, setAt] = useState<number | null>(null)
  const [width, setWidth] = useState(267)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width)
    })
    observer.observe(plot.current!)
    return () => observer.disconnect()
  }, [])
  const count = bars.length
  const barWidth = (width - barGap * (densestBars - 1)) / densestBars
  const groupWidth = count * barWidth + barGap * (count - 1)
  const start = (width - groupWidth) / 2
  const step = barWidth + barGap
  const maxOut = Math.max(...bars.map(bar => bar.counts[2]))
  // Keep one scale on both sides. Zero products always have zero height.
  const scale = (plotHeight - 2 * lift - segmentGap - 1) / (productCount + maxOut)
  const baseline = productCount * scale + segmentGap + lift
  const current = at === null ? undefined : bars[at]
  const left = start + (at ?? 0) * step
  const right = left + barWidth + 8
  /* beside the column: right while it fits there, else left */
  const tipX =
    right + tipWidth <= width || left < tipWidth + 8 ? Math.min(width - tipWidth, right) : left - tipWidth - 8
  const transition = reduced ? { duration: 0 } : spring

  return (
    <>
      <div
        ref={plot}
        className='stb-plot'
        style={{ height: plotHeight, gap: barGap }}
        role='slider'
        tabIndex={0}
        aria-label='Products by stock status'
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={at === null ? count : at + 1}
        aria-valuetext={describeBar(current ?? bars[count - 1])}
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) setAt(count - 1)
        }}
        onBlur={() => setAt(null)}
        onKeyDown={event => {
          const index = at ?? count - 1
          switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp':
              setAt(Math.min(count - 1, index + 1))
              break
            case 'ArrowLeft':
            case 'ArrowDown':
              setAt(Math.max(0, index - 1))
              break
            case 'Home':
              setAt(0)
              break
            case 'End':
              setAt(count - 1)
              break
            case 'Escape':
              setAt(null)
              break
            default:
              return
          }
          event.preventDefault()
        }}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          pick(event)
        }}
        onPointerMove={pick}
        onPointerUp={event => {
          if (event.pointerType !== 'mouse') setAt(null)
        }}
        onPointerLeave={() => setAt(null)}
        onPointerCancel={() => setAt(null)}
        data-scrub={current ? '' : undefined}
      >
        <span className='stb-base' style={{ top: baseline, left: start, width: groupWidth }} />
        {bars.map(({ counts }, i) => (
          <div
            key={i}
            className='stb-col'
            data-on={at === i || undefined}
            style={{ width: barWidth, '--i': i } as CSSProperties}
          >
            {counts.map((value, k) => (
              <span
                key={statuses[k]}
                className='stb-bar'
                style={{
                  height: seen || reduced ? value * scale : 0,
                  ...(k === 2
                    ? { top: baseline + 1 + lift }
                    : {
                        bottom:
                          plotHeight -
                          baseline +
                          lift +
                          (k && counts[0] && (seen || reduced) ? counts[0] * scale + segmentGap : 0)
                      })
                }}
              />
            ))}
          </div>
        ))}
        {/* ring and tooltip: placed at once when they appear, glide after */}
        {current && (
          <>
            <motion.span
              className='stb-ring'
              initial={false}
              transition={transition}
              animate={{ x: left - 3, y: current.counts[2] * scale - 3 }}
              style={{ width: barWidth + 6, height: productCount * scale + segmentGap + 2 * lift + 7 }}
            />
            <motion.div
              className='stb-tip'
              initial={false}
              transition={transition}
              animate={{ x: tipX }}
              style={{ width: tipWidth }}
            >
              <span className='stb-tip-head'>
                <b>{current.label}</b>
                <b>{productCount}</b>
              </span>
              {statuses.map((status, k) => (
                <div className='stb-tip-row' key={status}>
                  <i />
                  {status}
                  <b>{current.counts[k]}</b>
                </div>
              ))}
            </motion.div>
          </>
        )}
      </div>
      <div className='stb-axis' style={{ width: groupWidth }}>
        <span>{bars[0].label}</span>
        <span className='text-right'>{bars[count - 1].label}</span>
      </div>
    </>
  )

  function pick(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width) return
    const index = Math.round((event.clientX - rect.left - start - barWidth / 2) / step)
    setAt(Math.max(0, Math.min(count - 1, index)))
  }
}

function describeBar(bar: StockBars[number]) {
  return [bar.label, ...statuses.map((status, i) => `${status} ${bar.counts[i]}`)].join(', ')
}

export function StackedBars({ inventory, productCount }: StockProps) {
  /* Week first (2026-11-19): the steadier, fuller view to open on */
  const [period, setPeriod] = useState<Period>('Week')
  const [now] = useState(Date.now)
  const bars = useMemo(
    () => makeStockBars(period, { inventory, productCount }, now),
    [period, inventory, productCount, now]
  )
  const range =
    period === 'Month'
      ? `${bars[0].label}–${bars[bars.length - 1].label}`
      : dayFormat.formatRange(bars[0].start, bars[bars.length - 1].snapshot)

  return (
    <div className='dashboard-kpis min-w-0 lg:col-start-2'>
      <Card size='sm' className='borderline borderline-surface stb min-w-0 gap-0 py-0'>
        <CardHeader className='grow py-2.5'>
          <h2 className='flex items-center gap-2 font-semibold wrap-anywhere'>
            <HugeiconsIcon icon={BoxesIcon} className='size-4 shrink-0' aria-hidden='true' />
            Stock levels
          </h2>
        </CardHeader>
        {productCount ? (
          <CardContent className='flex min-w-0 flex-col gap-3'>
            <div className='stb-head'>
              <div className='flex-[1_1_100px]'>
                <p className='text-muted-foreground text-xs'>
                  {productCount} products · {range}
                </p>
              </div>
              <div className='stb-seg-ctl' role='group' aria-label='Stock period'>
                <span className='stb-thumb' data-period={period} aria-hidden />
                {(['Day', 'Week', 'Month'] as const).map(value => (
                  <button key={value} type='button' aria-pressed={value === period} onClick={() => setPeriod(value)}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
            {/* Stock is a snapshot. Never add the same units across dates. */}
            <div className='stb-figure'>
              <strong>{formatCount(inventory.totalUnits)}</strong> units on hand
            </div>
            <StockPlot bars={bars} productCount={productCount} />
          </CardContent>
        ) : (
          <CardContent>
            <p>No products to show.</p>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
