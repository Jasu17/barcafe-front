import { Navigate, Outlet } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

function ProtectedRoute({ allowedRoles }) {
  const { token, user } = useAuthStore()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/menu" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
