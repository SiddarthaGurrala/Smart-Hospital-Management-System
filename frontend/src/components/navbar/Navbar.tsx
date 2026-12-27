import { Link, useNavigate } from 'react-router-dom'
import { HeartPulse, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <nav className="w-full bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <HeartPulse className="text-blue-600" size={30} />
          <span className="text-2xl font-bold text-blue-700">
            MediSync
          </span>
        </Link>

        {/* User Details and Logout */}
        <div className="flex items-center gap-5">

          <div className="text-right">
            <p className="font-semibold text-gray-800">
              {user?.fullName}
            </p>
            <p className="text-sm text-gray-500">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </div>
    </nav>
  )
}

export default Navbar