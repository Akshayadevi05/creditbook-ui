
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { getCustomers, getOverview, getSummary } from '../api/endpoints'
import StatusBadge from '../components/StatusBadge'
import { dateText, errorMessage, money } from '../utils/format'

function Stat({ title, value, color }) {
  return (
    <div className="col-6 col-lg-3">
      <div className={'card stat-card ' + color}>
        <div className="card-body">
          <div className="text-muted small">{title}</div>
          <div className="fs-4 fw-bold">{value}</div>
        </div>
      </div>
    </div>
  )
}

function activityText(t) {
  const amount = money(t.amount)
  if (t.type === 'PAYMENT') return `${t.customerName} paid ${amount} (${t.branchName})`
  if (t.type === 'CREDIT') return `${t.customerName} took credit ${amount} (${t.branchName})`
  if (t.type === 'FINE') return `Late fine ${amount} added to ${t.customerName}`
  return `${amount} waived for ${t.customerName}`
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [overview, setOverview] = useState(null)
  const [defaulters, setDefaulters] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getSummary(), getOverview(), getCustomers()])
      .then(([s, o, customers]) => {
        setSummary(s)
        setOverview(o)
        setDefaulters(
          customers
            .filter((c) => Number(c.pendingBalance) > 0)
            .sort((a, b) => Number(b.pendingBalance) - Number(a.pendingBalance))
            .slice(0, 5),
        )
      })
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!summary || !overview) return <p>Loading...</p>

  return (
    <>
      <h4 className="mb-3">Dashboard</h4>

      <div className="row g-3 mb-4">
        <Stat title="Total pending" value={money(summary.totalPending)} color="red" />
        <Stat title="Received this month" value={money(summary.receivedThisMonth)} color="green" />
        <Stat title="Customers" value={summary.totalCustomers} color="blue" />
        <Stat title="Overdue" value={summary.overdueCustomers} color="amber" />
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold">
          Credit vs payment (last 6 months)
        </div>
        <div className="card-body" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={overview.chart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => money(value)} />
              <Legend />
              <Bar dataKey="credit" name="Credit" fill="#DC2626" />
              <Bar dataKey="payment" name="Payment" fill="#16A34A" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">Top defaulters</div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <tbody>
                  {defaulters.map((c) => (
                    <tr key={c.id}>
                      <td><Link to={`/customers/${c.id}`}>{c.name}</Link></td>
                      <td className="fw-semibold">{money(c.pendingBalance)}</td>
                      <td><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                  {defaulters.length === 0 && (
                    <tr>
                      <td className="text-center text-muted py-4">
                        Nobody owes money right now
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">Recent activity</div>
            <ul className="list-group list-group-flush">
              {overview.recent.map((t) => (
                <li key={t.id} className="list-group-item d-flex justify-content-between gap-2">
                  <span>
                    <Link to={`/customers/${t.customerId}`} className="text-decoration-none">
                      {activityText(t)}
                    </Link>
                  </span>
                  <span className="text-muted small text-nowrap">{dateText(t.txnDate)}</span>
                </li>
              ))}
              {overview.recent.length === 0 && (
                <li className="list-group-item text-muted">No entries yet</li>
              )}
            </ul>
            <div className="card-footer bg-white small text-muted">
              Fines added today: <b>{overview.finesToday}</b>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
