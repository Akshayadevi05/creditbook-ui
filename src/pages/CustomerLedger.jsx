
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCustomer, getLedger } from '../api/endpoints'
import ReminderModal from '../components/ReminderModal'
import StatusBadge from '../components/StatusBadge'
import TransactionModal from '../components/TransactionModal'
import { useAuth } from '../context/AuthContext'
import useSettings from '../hooks/useSettings'
import { dateText, errorMessage, money } from '../utils/format'

const TYPE_COLOR = {
  CREDIT: '#DC2626',
  PAYMENT: '#16A34A',
  FINE: '#D97706',
  WAIVER: '#2563EB'
}

const ADDS = ['CREDIT', 'FINE']

export default function CustomerLedger() {
  const { id } = useParams()
  const { isOwner } = useAuth()
  const settings = useSettings()

  const [customer, setCustomer] = useState(null)
  const [ledger, setLedger] = useState([])
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [reminder, setReminder] = useState(false)

  async function load() {
    try {
      const [c, entries] = await Promise.all([
        getCustomer(id),
        getLedger(id)
      ])

      setCustomer(c)
      setLedger(entries)
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    load()
  }, [id])

  if (error) {
    return (
      <>
        <div className="alert alert-danger">{error}</div>
        <Link to="/customers">Back to customers</Link>
      </>
    )
  }

  if (!customer) return <p>Loading...</p>

  const total = (type) =>
    ledger
      .filter((t) => t.type === type)
      .reduce((sum, t) => sum + Number(t.amount), 0)

  const pending = Number(customer.pendingBalance)

  return (
    <>
      <Link to="/customers" className="small">
        &larr; Back to customers
      </Link>

      <div className="card border-0 shadow-sm my-3">
        <div className="card-body d-flex flex-wrap justify-content-between gap-3">
          <div>
            <h4 className="mb-1">{customer.name}</h4>
            <div className="text-muted">
              {customer.phone} | {customer.address || 'No address'}
            </div>
          </div>

          <div className="text-md-end">
            <div className="text-muted small">Pending balance</div>
            <div className="fs-3 fw-bold">{money(pending)}</div>
            <StatusBadge status={customer.status} />
          </div>
        </div>

        <div className="card-footer bg-white d-flex flex-wrap gap-2">
          <button
            className="btn btn-danger"
            onClick={() => setModal('CREDIT')}
          >
            + Add credit
          </button>

          <button
            className="btn btn-success"
            disabled={pending <= 0}
            onClick={() => setModal('PAYMENT')}
          >
            + Add payment
          </button>

          {isOwner && (
            <button
              className="btn btn-dark"
              disabled={pending <= 0}
              onClick={() => setModal('WAIVER')}
            >
              Waive fine
            </button>
          )}

          <button
            className="btn btn-outline-success ms-md-auto"
            disabled={pending <= 0 || !settings}
            onClick={() => setReminder(true)}
          >
            WhatsApp reminder
          </button>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Note</th>
                <th>Branch</th>
                <th>Due</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>

            <tbody>
              {ledger.map((t) => (
                <tr key={t.id}>
                  <td className="text-nowrap">{dateText(t.txnDate)}</td>

                  <td>
                    <span
                      className="badge"
                      style={{ background: TYPE_COLOR[t.type] }}
                    >
                      {t.type}
                    </span>
                  </td>

                  <td>{t.note || '-'}</td>
                  <td>{t.branchName}</td>
                  <td className="text-nowrap">{dateText(t.dueDate)}</td>

                  <td
                    className={
                      'text-end ' +
                      (ADDS.includes(t.type)
                        ? 'amount-credit'
                        : 'amount-payment')
                    }
                  >
                    {ADDS.includes(t.type) ? '+ ' : '- '}
                    {money(t.amount)}
                  </td>
                </tr>
              ))}

              {ledger.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No entries yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted small mt-3">
        Pending = Credit + Fine - Payment - Waiver<br />
        {money(total('CREDIT'))} + {money(total('FINE'))} - {money(total('PAYMENT'))} -{' '}
        {money(total('WAIVER'))} = <b>{money(pending)}</b>
      </p>

      {modal && (
        <TransactionModal
          customer={customer}
          type={modal}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null)
            load()
          }}
        />
      )}

      {reminder && (
        <ReminderModal
          customer={customer}
          shopName={settings.shopName}
          onClose={() => setReminder(false)}
        />
      )}
    </>
  )
}
