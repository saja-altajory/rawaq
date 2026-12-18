export const STATUS = {
  pending: { label: 'قيد الانتظار', pill: 'bg-status-pending-bg text-on-surface', dot: 'bg-status-pending' },
  confirmed: { label: 'مؤكد', pill: 'bg-status-confirmed-bg text-on-surface', dot: 'bg-status-confirmed' },
  completed: { label: 'مكتمل', pill: 'bg-status-completed-bg text-status-completed' },
  cancelled: { label: 'ملغي', pill: 'bg-status-cancelled-bg text-status-cancelled' },
}

export default function StatusBadge({ status }) {
  const s = STATUS[status]
  return (
    <span className={`inline-flex items-center gap-xs px-md py-xs rounded-full shrink-0 ${s.pill}`}>
      {s.dot && <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />}
      <span className="font-caption text-caption">{s.label}</span>
    </span>
  )
}
