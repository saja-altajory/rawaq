import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft, Search, Store } from 'lucide-react'
import ClientLayout from '../components/ClientLayout'
import { Empty, ErrorBox, Loading } from '../components/States'
import { fieldClass } from '../components/ui'
import api, { getErrorMessage } from '../api/client'
import { CategoryIcon, useCategories } from '../utils/categories'

export default function ClientCategory() {
  const { categoryId } = useParams()
  const { categories } = useCategories()
  const category = categories.find((c) => String(c.categoryId) === categoryId)

  const [providers, setProviders] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/providers', { params: { categoryId } })
      setProviders(data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [categoryId])

  useEffect(() => { load() }, [load])

  const q = query.trim()
  const rows = providers.filter((p) => !q || p.businessName.includes(q))

  return (
    <ClientLayout active="home">
      <Link to="/client" className="inline-flex items-center gap-xs self-start text-on-surface-secondary hover:text-on-surface font-body text-body-md">
        <ArrowRight className="w-4 h-4" aria-hidden="true" /> الرئيسية
      </Link>

      <header className="flex items-center gap-md">
        <span className="w-12 h-12 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
          <CategoryIcon name={category?.icon} className="w-6 h-6" />
        </span>
        <div>
          <h1 className="font-bold text-3xl text-on-surface">{category?.name || 'التصنيف'}</h1>
          <p className="font-body text-base text-on-surface-secondary">اختر المركز المناسب لعرض خدماته والحجز</p>
        </div>
      </header>

      {providers.length > 3 && (
        <label className="relative flex items-center w-full">
          <span aria-hidden="true" className="absolute right-lg text-on-surface-hint pointer-events-none"><Search className="w-4 h-4" /></span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم المركز..." className={fieldClass(false, 'min-h-12 pr-3xl pl-lg py-md')} />
        </label>
      )}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <Empty Icon={Store} text={q ? 'لا توجد مراكز مطابقة لبحثك.' : 'لا توجد مراكز في هذا التصنيف حالياً.'}>
          <Link to="/client" className="inline-flex items-center justify-center min-h-[40px] px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover font-body text-body-md">تصفح تصنيفات أخرى</Link>
        </Empty>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          {rows.map((p) => (
            <Link
              key={p.providerId} to={`/client/provider/${p.providerId}`}
              className="bg-surface border border-border rounded-card-lg p-xl flex items-center justify-between gap-md hover:border-primary transition-colors duration-state-change"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="w-11 h-11 rounded-card bg-surface-subtle text-on-surface-secondary flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs min-w-0">
                  <h2 className="font-title text-section-title text-on-surface truncate">{p.businessName}</h2>
                  <span className="font-caption text-caption text-on-surface-secondary tabular-nums">
                    {p.servicesCount} {p.servicesCount === 1 ? 'خدمة' : 'خدمات'} •{' '}
                    {p.minPrice === p.maxPrice ? `${p.minPrice} د.ل` : `${p.minPrice} – ${p.maxPrice} د.ل`}
                  </span>
                </div>
              </div>
              <ChevronLeft className="w-5 h-5 text-on-surface-hint shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </section>
      )}
    </ClientLayout>
  )
}
