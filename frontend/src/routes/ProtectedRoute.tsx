
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type UserRole = 'PATIENT' | 'DOCTOR' | 'SUPER_ADMIN'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth()

  // Check whether the user is logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user's role is allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
