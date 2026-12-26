import { addDays, endOfMonth, format, startOfMonth, startOfWeek, subDays, subMonths } from 'date-fns'

const periods = { Day: 7, Week: 4, Month: 12 }
export type Period = keyof typeof periods

const manilaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' })

function weekLabel(start: Date, end: Date) {
  if (start.getMonth() === end.getMonth()) return `${format(start, 'MMM d')}-${format(end, 'd')}`

  const last = endOfMonth(start)
  const next = addDays(last, 1)
  const firstPart =
    start.getDate() === last.getDate() ? format(start, 'MMM d') : `${format(start, 'MMM d')}-${last.getDate()}`
  const secondPart = end.getDate() === 1 ? format(next, 'MMM dd') : `${format(next, 'MMM dd')}-${format(end, 'dd')}`
  return `${firstPart} & ${secondPart}`
}

export function stockPeriods(period: Period, now: number) {
  const today = new Date(`${manilaDate.format(now)}T12:00:00`)
  return Array.from({ length: periods[period] }, (_, index) => {
    const back = periods[period] - index - 1
    let start = subDays(today, back)
    let end = start
    let label = format(start, 'MMM d')
    if (period === 'Week') {
      start = subDays(startOfWeek(today, { weekStartsOn: 1 }), back * 7)
      end = addDays(start, 6)
      label = weekLabel(start, end)
    } else if (period === 'Month') {
      start = startOfMonth(subMonths(today, back))
      end = endOfMonth(start)
      label = format(start, 'MMM')
    }
    const snapshot = back ? end : today
    return { label, start, snapshot }
  })
}
