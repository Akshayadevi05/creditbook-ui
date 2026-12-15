
import { useEffect, useState } from 'react'
import {
  createBranch,
  createStaff,
  getBranches,
  getUsers,
  setUserActive,
} from '../api/endpoints'
import { errorMessage } from '../utils/format'

export default function Branches() {
  const [branches, setBranches] = useState([])
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [branchForm, setBranchForm] = useState({
    name: '',
    address: '',
  })

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    branchId: '',
  })

  async function load() {
    try {
      const [b, u] = await Promise.all([
        getBranches(),
        getUsers(),
      ])
      setBranches(b)
      setUsers(u)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function run(action, doneText) {
    setError('')
    setMessage('')

    try {
      await action()
      setMessage(doneText)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  function addBranch(e) {
    e.preventDefault()

    run(async () => {
      await createBranch(branchForm)
      setBranchForm({ name: '', address: '' })
    }, 'Branch added')
  }

  function addStaff(e) {
    e.preventDefault()

    run(async () => {
      await createStaff({
        ...staffForm,
        branchId: Number(staffForm.branchId),
      })

      setStaffForm({
        name: '',
        email: '',
        password: '',
        branchId: '',
      })
    }, 'Staff login created')
  }

  return (
    <>
      <h4 className="mb-3">Branches and staff logins</h4>

      {error && (
        <div className="alert alert-danger py-2">{error}</div>
      )}

      {message && (
        <div className="alert alert-success py-2">{message}</div>
      )}

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-white fw-semibold">
              Branches
            </div>

            <ul className="list-group list-group-flush">
              {branches.map((b) => (
                <li key={b.id} className="list-group-item">
                  <b>{b.name}</b>
                  <div className="text-muted small">
                    {b.address || 'No address'}
                  </div>
                </li>
              ))}
            </ul>

            <form className="card-body border-top" onSubmit={addBranch}>
              <div className="mb-2">
                <input
                  className="form-control"
                  placeholder="Branch name"
                  required
                  value={branchForm.name}
                  onChange={(e) =>
                    setBranchForm({
                      ...branchForm,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="mb-2">
                <input
                  className="form-control"
                  placeholder="Address"
                  value={branchForm.address}
                  onChange={(e) =>
                    setBranchForm({
                      ...branchForm,
                      address: e.target.value,
                    })
                  }
                />
              </div>

              <button className="btn btn-primary btn-sm">
                + Add branch
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-white fw-semibold">
              Staff logins
            </div>

            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Branch</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.branchName || 'All'}</td>
                      <td>{u.role}</td>
                      <td>
                        <span
                          className={
                            'badge ' +
                            (u.active ? 'bg-success' : 'bg-secondary')
                          }
                        >
                          {u.active ? 'Active' : 'Disabled'}
                        </span>
                      </td>

                      <td>
                        {u.role !== 'OWNER' && (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() =>
                              run(
                                () => setUserActive(u.id, !u.active),
                                u.active
                                  ? 'Login disabled'
                                  : 'Login enabled',
                              )
                            }
                          >
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form className="card-body border-top" onSubmit={addStaff}>
              <div className="row g-2">
                <div className="col-md-6">
                  <input
                    className="form-control"
                    placeholder="Name"
                    required
                    value={staffForm.name}
                    onChange={(e) =>
                      setStaffForm({
                        ...staffForm,
                        name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Email"
                    required
                    value={staffForm.email}
                    onChange={(e) =>
                      setStaffForm({
                        ...staffForm,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password (min 6)"
                    required
                    minLength={6}
                    value={staffForm.password}
                    onChange={(e) =>
                      setStaffForm({
                        ...staffForm,
                        password: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <select
                    className="form-select"
                    required
                    value={staffForm.branchId}
                    onChange={(e) =>
                      setStaffForm({
                        ...staffForm,
                        branchId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select branch</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button className="btn btn-primary btn-sm mt-2">
                + Add staff
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
