import { useEffect, useState } from 'react'
import { Search, SearchX, X } from 'lucide-react'
import ClientLayout from '../components/ClientLayout'
import ServiceCard from '../components/ServiceCard'
import { Empty, ErrorBox, Loading } from '../components/States'
import { fieldClass } from '../components/ui'
import api, { getErrorMessage } from '../api/client'

const RECENT_KEY = 'recentSearches'
const MAX_RECENT = 5

const FILTERS = [
  { key: 'all', label: 'الكل', params: {} },
  { key: 'under-50', label: '50 د.ل فأقل', params: { maxPrice: 50 } },
  { key: 'over-50', label: 'أكثر من 50 د.ل', params: { minPrice: 50.01 } },
  { key: 'dur-30', label: '30 دقيقة فأقل', params: {}, test: (s) => s.durationMinutes <= 30 },
]

const loadRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || []
  } catch {
    return []
  }
}

export default function ClientSearch() {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [filter, setFilter] = useState('all')
  const [recent, setRecent] = useState(loadRecent)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    let cancelled = false
    const active = FILTERS.find((f) => f.key === filter)
    setLoading(true)
    setError('')

    api
      .get('/services', { params: { ...(debounced && { search: debounced }), ...active.params } })
      .then(({ data }) => {
        if (cancelled) return
        setResults(active.test ? data.data.filter(active.test) : data.data)
        if (debounced.length >= 2) {
          setRecent((list) => {
            const next = [debounced, ...list.filter((r) => r !== debounced)].slice(0, MAX_RECENT)
            localStorage.setItem(RECENT_KEY, JSON.stringify(next))
            return next
          })
        }
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false))

    return () => { cancelled = true }
  }, [debounced, filter, reloadKey])

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY)
    setRecent([])
  }

  return (
    <ClientLayout active="search">
      <header><h1 className="font-title text-page-title text-on-surface">البحث عن خدمة</h1></header>

      <label className="relative flex items-center w-full">
        <span aria-hidden="true" className="absolute right-lg text-on-surface-hint pointer-events-none"><Search className="w-5 h-5" /></span>
        <input
          type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus
          placeholder="اكتب اسم الخدمة مثل: كشف عام، استشارة..."
          className={fieldClass(false, 'min-h-12 pr-3xl pl-lg py-md rounded-card text-body-lg')}
        />
      </label>

      <section className="flex flex-col gap-md">
        {recent.length > 0 && (
          <div className="flex flex-wrap items-center gap-sm">
            <span className="font-caption text-caption text-on-surface-secondary">عمليات بحث أخيرة:</span>
            {recent.map((r) => (
              <button key={r} type="button" onClick={() => setQuery(r)} className="px-md py-xs rounded-full bg-surface border border-border text-on-surface-secondary hover:border-primary hover:text-on-surface font-caption text-caption transition-colors duration-state-change">{r}</button>
            ))}
            <button type="button" onClick={clearRecent} aria-label="مسح عمليات البحث الأخيرة" className="p-xs text-on-surface-hint hover:text-status-cancelled">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="flex items-center gap-sm overflow-x-auto pb-xs">
          {FILTERS.map((f) => (
            <button
              key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}
              className={`px-md py-sm rounded-full font-caption text-caption shrink-0 transition-colors duration-state-change ${filter === f.key ? 'bg-primary text-on-primary' : 'bg-surface border border-border text-on-surface-secondary hover:border-primary'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="نتائج البحث" aria-live="polite" className="flex flex-col gap-lg">
        {loading ? (
          <Loading text="جاري البحث..." />
        ) : error ? (
          <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : results.length > 0 ? (
          <>
            <span className="font-caption text-caption text-on-surface-secondary">{results.length} نتيجة</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              {results.map((s) => <ServiceCard key={s.serviceId} service={s} as="h2" />)}
            </div>
          </>
        ) : (
          <Empty Icon={SearchX} text="لم نجد خدمات مطابقة لبحثك، جرّب كلمات أخرى." />
        )}
      </section>
    </ClientLayout>
  )
}
