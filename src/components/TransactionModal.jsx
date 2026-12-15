
import { useState } from 'react'
import { addTransaction } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import { errorMessage, money, todayISO } from '../utils/format'
import BranchSelect from './BranchSelect'

const TITLES = {
  CREDIT: 'Add credit',
  PAYMENT: 'Add payment',
  WAIVER: 'Waive fine or balance',
}

const BUTTONS = {
  CREDIT: 'btn-danger',
  PAYMENT: 'btn-success',
  WAIVER: 'btn-dark',
}

export default function TransactionModal({ customer, type, onClose, onSaved }) {
  const { user } = useAuth()
  const isCredit = type === 'CREDIT'

  const [amount, setAmount] = useState('')
  const [branchId, setBranchId] = useState(
    user.role === 'OWNER' ? '' : String(user.branchId)
  )
  const [txnDate, setTxnDate] = useState(todayISO())
 const [dueDate, setDueDate] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

 function changeDate(value) {
  setTxnDate(value)
}

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!(Number(amount) > 0)) {
      setError('Amount must be greater than 0')
      return
    }

    setBusy(true)

    try {
      const body = {
        customerId: customer.id,
        branchId: Number(branchId),
        type,
        amount: Number(amount),
        note,
      }

      if (isCredit) {
        body.txnDate = txnDate
        if (dueDate) body.dueDate = dueDate
      }

      await addTransaction(body)
      onSaved()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div
      className="modal d-block"
      style={{ background: 'rgba(15, 23, 42, 0.5)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <form className="modal-content" onSubmit={handleSubmit}>
          <div className="modal-header">
            <h5 className="modal-title">{TITLES[type]}</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            />
          </div>

          <div className="modal-body">
            {error && (
              <div className="alert alert-danger py-2">{error}</div>
            )}

            <p className="mb-3">
              Customer: <b>{customer.name}</b>
              <br />
              <span className="text-muted small">
                Pending now: {money(customer.pendingBalance)}
              </span>
            </p>

            <div className="mb-3">
              <label className="form-label">Amount</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="form-control"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />

              {!isCredit && (
                <div className="form-text">
                  Cannot be more than the pending balance.
                </div>
              )}
            </div>

            <BranchSelect
              value={branchId}
              onChange={setBranchId}
            />

            {isCredit && (
              <div className="row">
                <div className="col-6 mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={txnDate}
                    required
                    onChange={(e) => changeDate(e.target.value)}
                  />
                </div>

               <div className="col-6 mb-3">
  <label className="form-label">Due date</label>
  <input
    type="date"
    className="form-control"
    value={dueDate}
    min={txnDate}
    onChange={(e) => setDueDate(e.target.value)}
  />
  <div className="form-text">Empty = shop default</div>
</div>
              </div>
            )}

            <div className="mb-2">
              <label className="form-label">Note</label>
              <input
                className="form-control"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isCredit
                    ? 'Monthly groceries'
                    : type === 'PAYMENT'
                      ? 'Cash or UPI'
                      : 'Reason'
                }
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-light"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              className={'btn ' + BUTTONS[type]}
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
