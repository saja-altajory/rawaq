import { useCallback, useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import { toDateTime } from '../utils/format'

export const ACTIVE_STATUSES = ['pending', 'confirmed']

export const NEXT_STATUS = {
  pending: { status: 'confirmed', label: 'تأكيد الموعد' },
  confirmed: { status: 'completed', label: 'تم الإتمام' },
}

export const startOf = (a) => toDateTime(a.apptDate, a.startTime)
export const hasStarted = (a) => startOf(a).getTime() <= Date.now()


export const notifyAppointmentsChanged = () => window.dispatchEvent(new Event('appointments:changed'))


export default function useProviderAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/appointments/provider')
      setAppointments(data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  const replace = (updated) =>
    setAppointments((list) => list.map((a) => (a.appointmentId === updated.appointmentId ? { ...a, ...updated } : a)))

  // عرض الخطا
  const changeStatus = useCallback(async (id, status) => {
    const { data } = await api.patch(`/appointments/${id}/status`, { status })
    replace(data.data)
    notifyAppointmentsChanged()
    return data.data
  }, [])

  const cancel = useCallback(async (id) => {
    const { data } = await api.patch(`/appointments/${id}/cancel`)
    replace(data.data)
    notifyAppointmentsChanged()
    return data.data
  }, [])

  return { appointments, loading, error, reload, changeStatus, cancel }
}
