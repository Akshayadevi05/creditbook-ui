
import { useState } from 'react'
import { addTransaction, createCustomer, updateCustomer } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../utils/format'
import BranchSelect from './BranchSelect'

export default function CustomerModal({ customer, onClose, onSaved }) {
  const { user } = useAuth()
  const editing = Boolean(customer)

  const [name, setName] = useState(customer?.name || '')
  const [phone, setPhone] = useState(customer?.phone || '')
  const [address, setAddress] = useState(customer?.address || '')
  const [oldAmount, setOldAmount] = useState('')
  const [branchId, setBranchId] = useState(
    user.role === 'OWNER' ? '' : String(user.branchId)
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    try {
      const body = { name, phone, address }

      if (editing) {
        await updateCustomer(customer.id, body)
      } else {
        const created = await createCustomer(body)

        if (Number(oldAmount) > 0) {
          try {
            await addTransaction({
              customerId: created.id,
              branchId: Number(branchId),
              type: 'CREDIT',
              amount: Number(oldAmount),
              note: 'Opening balance',
            })
          } catch (err) {
            alert(
              'Customer saved, but the opening balance failed: ' +
                errorMessage(err) +
                '. Please add it as a credit from the customer page.'
            )
          }
        }
      }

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
            <h5 className="modal-title">
              {editing ? 'Edit customer' : 'Add customer'}
            </h5>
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

            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                className="form-control"
                value={name}
                required
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Phone (10 digits)</label>
              <input
                className="form-control"
                value={phone}
                required
                maxLength={10}
                inputMode="numeric"
                pattern="[0-9]{10}"
                title="Exactly 10 digits"
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, ''))
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Address</label>
              <input
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {!editing && (
              <>
                <div className="mb-3">
                  <label className="form-label">
                    Old pending amount (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    value={oldAmount}
                    onChange={(e) => setOldAmount(e.target.value)}
                  />
                  <div className="form-text">
                    Old amount is saved as a CREDIT entry with note
                    'Opening balance'.
                  </div>
                </div>

                {Number(oldAmount) > 0 && (
                  <BranchSelect
                    value={branchId}
                    onChange={setBranchId}
                  />
                )}
              </>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-light"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving...' : 'Save customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
