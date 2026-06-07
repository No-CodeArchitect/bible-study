import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths, isToday, isFuture, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'

export function getKSTDate() {
  const now = new Date()
  const kst = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Seoul' }))
  return kst
}

export function getKSTDateString() {
  const kst = getKSTDate()
  return format(kst, 'yyyy-MM-dd')
}

export function formatKoreanDate(dateStr) {
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr
  return format(date, 'yyyy년 M월 d일 EEEE', { locale: ko })
}

export function formatMonth(dateStr) {
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr
  return format(date, 'yyyy년 M월', { locale: ko })
}

export function getMonthDays(year, month) {
  const start = startOfMonth(new Date(year, month))
  const end = endOfMonth(new Date(year, month))
  return eachDayOfInterval({ start, end })
}

export function getStartDayOfMonth(year, month) {
  return getDay(startOfMonth(new Date(year, month)))
}

export function formatDateString(date) {
  return format(date, 'yyyy-MM-dd')
}

export { subMonths, addMonths, isToday, isFuture, parseISO, format }
