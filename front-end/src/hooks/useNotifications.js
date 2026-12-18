import { useCallback, useEffect, useState } from 'react'
import api from '../api/client'

const REFRESH_MS = 30 * 1000
const LIMIT = 20

const TONE_BY_TYPE = {
  new_booking: 'pending',
  booking_confirmed: 'confirmed',
  booking_completed: 'confirmed',
  booking_cancelled: 'cancelled',
}

const rtf = new Intl.RelativeTimeFormat('ar-LY-u-nu-latn', { numeric: 'auto' })
const timeAgo = (iso) => {
  const seconds = Math.round((new Date(iso) - Date.now()) / 1000)
  const abs = Math.abs(seconds)
  if (abs < 60) return 'الآن'
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(seconds / 86400), 'day')
  return new Date(iso).toLocaleDateString('ar-LY-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function useNotifications(user) {
  const href = user?.role === 'provider' ? '/admin/appointments' : '/client/appointments'
  const [raw, setRaw] = useState([])
  const [unread, setUnread] = useState(0)

  const load = useCallback(async () => {
    if (!user) return
    try {
      const { data } = await api.get('/notifications', { params: { limit: LIMIT } })
      setRaw(data.data)
      setUnread(data.unreadCount)
    } catch {
    }
  }, [user])

  useEffect(() => {
    load()
    const timer = setInterval(load, REFRESH_MS)
    window.addEventListener('appointments:changed', load)
    return () => {
      clearInterval(timer)
      window.removeEventListener('appointments:changed', load)
    }
  }, [load])

  const items = raw.map((n) => ({
    id: n.notificationId,
    tone: TONE_BY_TYPE[n.type] || 'pending',
    title: n.title,
    text: n.message,
    when: timeAgo(n.createdAt),
    href,
    isRead: n.isRead,
  }))

  const markAllRead = useCallback(async () => {
    if (!unread) return
    setUnread(0)
    try {
      await api.patch('/notifications/read-all')
      setRaw((list) => list.map((n) => ({ ...n, isRead: true })))
    } catch {
      load()
    }
  }, [unread, load])

  const remove = useCallback(async (id) => {
    setRaw((list) => list.filter((n) => n.notificationId !== id))
    try {
      const { data } = await api.delete(`/notifications/${id}`)
      setUnread(data.unreadCount)
    } catch {
      load()
    }
  }, [load])

  return { items, unread, markAllRead, remove }
}
