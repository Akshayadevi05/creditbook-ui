
const COLORS = {
  CLEARED: '#16A34A',
  PENDING: '#2563EB',
  OVERDUE: '#D97706',
}

export default function StatusBadge({ status }) {
  const label = status.charAt(0) + status.slice(1).toLowerCase()

  return (
    <span
      className="badge"
      style={{ background: COLORS[status] || '#64748B' }}
    >
      {label}
    </span>
  )
}
