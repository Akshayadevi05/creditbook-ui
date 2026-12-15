
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Branches from './pages/Branches'
import CustomerLedger from './pages/CustomerLedger'
import Customers from './pages/Customers'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

export default function App() {
  const { user } = useAuth()
  const home = user?.role === 'OWNER' ? '/dashboard' : '/customers'

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={home} replace /> : <Login />}
      />

      {/* any logged-in person */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/:id" element={<CustomerLedger />} />
        </Route>
      </Route>

      {/* owner only */}
      <Route element={<ProtectedRoute roles={['OWNER']} />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/branches" element={<Branches />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  )
}
