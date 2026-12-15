
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useSettings from '../hooks/useSettings'

export default function Layout() {
  const { user, isOwner, logout } = useAuth()
  const settings = useSettings()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">CreditBook</div>

        <nav className="nav flex-column">
          {isOwner && (
            <NavLink to="/dashboard" className="side-link">
              Dashboard
            </NavLink>
          )}

          <NavLink to="/customers" className="side-link">
            Customers
          </NavLink>

          {isOwner && (
            <NavLink to="/reports" className="side-link">
              Reports
            </NavLink>
          )}

          {isOwner && (
            <NavLink to="/branches" className="side-link">
              Branches &amp; Staff
            </NavLink>
          )}

          {isOwner && (
            <NavLink to="/settings" className="side-link">
              Settings
            </NavLink>
          )}
        </nav>

        <button
          type="button"
          className="side-link logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="content">
        <div className="topbar">
          <div className="fw-semibold">Vanakkam, {user.name}</div>

          <div className="text-muted small">
            {settings ? settings.shopName + ' | ' : ''}
            {user.role} | {isOwner ? 'All branches' : user.branchName}
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  )
}
