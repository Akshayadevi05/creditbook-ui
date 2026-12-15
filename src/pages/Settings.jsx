
import { useEffect, useState } from 'react'
import { getSettings, updateSettings } from '../api/endpoints'
import { errorMessage } from '../utils/format'

export default function Settings() {
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getSettings()
      .then(setForm)
      .catch((err) => setError(errorMessage(err)))
  }, [])

  function change(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)

    try {
      const saved = await updateSettings({
        shopName: form.shopName,
        fineAmount: Number(form.fineAmount),
        graceDays: Number(form.graceDays),
        defaultCreditDays: Number(form.defaultCreditDays),
      })
      setForm(saved)
      setMessage('Settings saved. New credits and the next fine run will use these values.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!form) {
    return error ? <div className="alert alert-danger">{error}</div> : <p>Loading...</p>
  }

  return (
    <>
      <h4 className="mb-3">Shop settings</h4>
      <div className="card border-0 shadow-sm" style={{ maxWidth: 520 }}>
        <form className="card-body" onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {message && <div className="alert alert-success py-2">{message}</div>}

          <div className="mb-3">
            <label className="form-label">Late fine amount (Rs)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              required
              value={form.fineAmount}
              onChange={(e) => change('fineAmount', e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Grace days after due date</label>
            <input
              type="number"
              min="0"
              step="1"
              className="form-control"
              required
              value={form.graceDays}
              onChange={(e) => change('graceDays', e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Default credit period (days)</label>
            <input
              type="number"
              min="1"
              step="1"
              className="form-control"
              required
              value={form.defaultCreditDays}
              onChange={(e) => change('defaultCreditDays', e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Shop name</label>
            <input
              className="form-control"
              required
              value={form.shopName}
              onChange={(e) => change('shopName', e.target.value)}
            />
          </div>

          <div className="form-text mb-3">
            Fine is added once per overdue credit entry, only when the customer still owes money.
          </div>

          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : 'Save settings'}
          </button>
        </form>
      </div>
    </>
  )
}
