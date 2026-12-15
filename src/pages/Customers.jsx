
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCustomers } from '../api/endpoints'
import CustomerModal from '../components/CustomerModal'
import StatusBadge from '../components/StatusBadge'
import { errorMessage, money } from '../utils/format'

const FILTERS = ['ALL', 'PENDING', 'CLEARED', 'OVERDUE']

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)

  async function load() {
    try {
      setCustomers(await getCustomers())
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()

    return customers.filter((c) => {
      const matchesText =
        !q || c.name.toLowerCase().includes(q) || c.phone.includes(q)

      const matchesStatus = filter === 'ALL' || c.status === filter

      return matchesText && matchesStatus
    })
  }, [customers, search, filter])

  const phoneText = (p) => p.slice(0, 5) + ' ' + p.slice(5)

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Customers</h4>

        <button
          className="btn btn-primary"
          onClick={() => setModal({ customer: null })}
        >
          + Add customer
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            className="form-control"
            placeholder="Search name or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-7 d-flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={
                'btn btn-sm ' +
                (filter === f ? 'btn-primary' : 'btn-outline-secondary')
              }
              onClick={() => setFilter(f)}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <p>Loading...</p>}

      {!loading && !error && (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Pending</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {shown.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{phoneText(c.phone)}</td>
                    <td className="fw-semibold">
                      {money(c.pendingBalance)}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="text-nowrap">
                      <Link
                        to={`/customers/${c.id}`}
                        className="btn btn-sm btn-outline-primary me-2"
                      >
                        View
                      </Link>

                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setModal({ customer: c })}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}

                {shown.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center text-muted py-4"
                    >
                      No customers found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <CustomerModal
          customer={modal.customer}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null)
            load()
          }}
        />
      )}
    </>
  )
}
