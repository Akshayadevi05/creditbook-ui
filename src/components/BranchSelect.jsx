
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import useBranches from '../hooks/useBranches'

export default function BranchSelect({ value, onChange }) {
  const { user, isOwner } = useAuth()
  const branches = useBranches()

  useEffect(() => {
    if (isOwner && !value && branches.length > 0) {
      onChange(String(branches[0].id))
    }
  }, [isOwner, value, branches, onChange])

  return (
    <div className="mb-3">
      <label className="form-label">Branch</label>

      {isOwner ? (
        <select
          className="form-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        >
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="form-control"
          value={user.branchName || ''}
          disabled
        />
      )}
    </div>
  )
}
