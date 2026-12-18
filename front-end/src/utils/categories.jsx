import { Briefcase, Car, Dumbbell, GraduationCap, LayoutGrid, Scissors, Sparkles, Stethoscope } from 'lucide-react'
import { useEffect, useState } from 'react'
import api from '../api/client'

const ICONS = { Briefcase, Car, Dumbbell, GraduationCap, LayoutGrid, Scissors, Sparkles, Stethoscope }

export const CategoryIcon = ({ name, className = 'w-5 h-5' }) => {
  const Icon = ICONS[name] || LayoutGrid
  return <Icon className={className} aria-hidden="true" />
}

// اسم النشاط
export const businessNameOf = (provider) => provider?.businessName || provider?.fullName || ''

// قائمة التصنيفات 
let cache = null
export function useCategories() {
  const [categories, setCategories] = useState(cache || [])
  const [loading, setLoading] = useState(!cache)
  const [error, setError] = useState('')

  useEffect(() => {
    if (cache) return
    api
      .get('/categories')
      .then(({ data }) => {
        cache = data.data
        setCategories(data.data)
      })
      .catch(() => setError('تعذّر تحميل التصنيفات'))
      .finally(() => setLoading(false))
  }, [])

  return { categories, loading, error }
}
