const pad = (n) => String(n).padStart(2, '0')
const LOCALE = 'ar-LY-u-nu-latn' 

export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayStr = () => toDateStr(new Date())

export const addDays = (date, days) => {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export const parseDate = (dateStr) => new Date(`${dateStr}T00:00:00`)

// تاريخ + وقت 
export const toDateTime = (dateStr, timeStr) => new Date(`${dateStr}T${timeStr}`)

export const formatTime = (time) => {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  const suffix = h < 12 ? 'ص' : 'م'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${pad(h12)}:${pad(m)} ${suffix}`
}

export const formatDate = (dateStr) =>
  parseDate(dateStr).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })

export const formatDateLong = (dateStr) => {
  const today = todayStr()
  const tomorrow = toDateStr(addDays(new Date(), 1))
  const full = parseDate(dateStr).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  if (dateStr === today) return `اليوم، ${formatDate(dateStr)}`
  if (dateStr === tomorrow) return `غداً، ${formatDate(dateStr)}`
  return full
}

export const weekdayName = (date) => date.toLocaleDateString(LOCALE, { weekday: 'long' })
export const monthYear = (date) => date.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })

export const formatPrice = (price) => `${Number(price)} د.ل`

// كم ساعة على الموعد
export const hoursUntil = (dateStr, timeStr) => (toDateTime(dateStr, timeStr) - Date.now()) / 36e5
