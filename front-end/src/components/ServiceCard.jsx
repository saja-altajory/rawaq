import { Link } from 'react-router-dom'
import { Clock, Store } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { businessNameOf } from '../utils/categories'

export default function ServiceCard({ service, as: Heading = 'h3', showProvider = true }) {
  const provider = service.provider
  return (
    <article className="h-full bg-surface border border-border rounded-card-lg p-xl flex flex-col justify-between gap-lg">
      <header className="flex flex-col gap-xs">
        <div className="flex items-start justify-between gap-md">
          <Heading className="font-title text-section-title text-on-surface">{service.name}</Heading>
          <span className="font-numeric text-numeric-md text-primary-hover tabular-nums shrink-0">{formatPrice(service.price)}</span>
        </div>
        {showProvider && provider && (
          <Link to={`/client/provider/${provider.userId}`} className="inline-flex items-center gap-xs self-start font-caption text-caption text-on-surface-secondary hover:text-primary-hover">
            <Store className="w-3.5 h-3.5 text-on-surface-hint" aria-hidden="true" />
            {businessNameOf(provider)}
            {provider.category && <span className="text-on-surface-hint">• {provider.category.name}</span>}
          </Link>
        )}
        {service.description && (
          <p className="font-body text-body-md text-on-surface-secondary text-balance">{service.description}</p>
        )}
      </header>
      <footer className="flex items-center justify-between pt-md border-t border-border">
        <span className="inline-flex items-center gap-xs text-on-surface-secondary">
          <Clock className="w-4 h-4 text-on-surface-hint" aria-hidden="true" />
          <span className="font-caption text-caption tabular-nums">{service.durationMinutes} دقيقة</span>
        </span>
        <Link to={`/client/booking/${service.serviceId}`} className="inline-flex items-center justify-center min-h-10 px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover transition-colors duration-state-change">
          <span className="font-body text-body-md">احجز الآن</span>
        </Link>
      </footer>
    </article>
  )
}
