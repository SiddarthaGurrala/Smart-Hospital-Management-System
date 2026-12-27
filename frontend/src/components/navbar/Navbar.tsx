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
    <nav className="sticky top-0 z-40 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shadow-lg shadow-slate-950/30 px-4 sm:px-6 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow-md shadow-blue-500/25 group-hover:shadow-lg group-hover:shadow-cyan-500/35 transition-all">
            <HeartPulse size={22} className="group-hover:scale-110 transition-transform" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent tracking-tight">
            MediSync
          </span>
        </Link>

        {/* User Details and Logout */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-100 leading-tight">
              {user?.fullName}
            </p>
            <span className="inline-block mt-0.5 text-[11px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {user?.role?.replace('_', ' ')}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="btn-pop flex items-center gap-2 bg-rose-500/15 text-rose-300 border border-rose-500/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-rose-600 hover:text-white hover:border-rose-600 hover:shadow-rose-500/25 cursor-pointer transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>

      </div>
    </nav>
  )
}

export default Navbar