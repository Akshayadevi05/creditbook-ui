
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../utils/format'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    try {
      await login(email, password)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="row g-0 min-vh-100">
      <div className="col-md-6 d-none d-md-flex flex-column justify-content-center p-5 text-white login-left">
        <h1 className="fw-bold">CreditBook</h1>
        <p className="fs-5">
          Digital credit book for your shop and its branches
        </p>
        <ul className="list-unstyled">
          <li>&#10003; Record credit and payments</li>
          <li>&#10003; Automatic late fine</li>
          <li>&#10003; One book for every branch</li>
        </ul>
      </div>

      <div className="col-md-6 d-flex align-items-center justify-content-center p-4 bg-white">
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 360 }}>
          <h3 className="mb-1">Login</h3>
          <p className="text-muted small">
            Use the account given by the shop owner
          </p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary w-100" disabled={busy}>
            {busy ? 'Please wait...' : 'Login'}
          </button>

          <p className="text-muted small mt-3 mb-0">
            No public registration (owner creates logins)
          </p>
        </form>
      </div>
    </div>
  )
}
