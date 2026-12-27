
import { Link } from 'react-router-dom'
import { Activity, CalendarCheck, HeartPulse, ShieldCheck } from 'lucide-react'

function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-blue-700">
          <HeartPulse size={28} />
          MediSync
        </h1>

        <div className="flex items-center gap-4">
          <Link to="/login" className="font-medium text-slate-700 hover:text-blue-600">
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="mx-auto grid max-w-7xl items-center gap-12 px-8 py-20 md:grid-cols-2">
        <div>
          <p className="mb-4 font-semibold uppercase tracking-wider text-blue-600">
            Smart Hospital Management System
          </p>

          <h2 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
            Better Healthcare,
            <span className="text-blue-600"> Connected Together.</span>
          </h2>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            MediSync makes healthcare management simpler by connecting
            patients, doctors, and hospital administrators through one platform.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Get Started
            </Link>

            <Link
              to="/login"
              className="rounded-lg border border-blue-600 px-7 py-3 font-semibold text-blue-600 hover:bg-blue-50"
            >
              Login
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-7 shadow-md">
            <Activity className="mb-4 text-blue-600" size={36} />
            <h3 className="text-xl font-bold text-slate-800">Health Management</h3>
            <p className="mt-2 text-slate-600">
              Access your healthcare information in one place.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-md">
            <CalendarCheck className="mb-4 text-blue-600" size={36} />
            <h3 className="text-xl font-bold text-slate-800">Appointments</h3>
            <p className="mt-2 text-slate-600">
              Manage appointments with doctors easily.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-md sm:col-span-2">
            <ShieldCheck className="mb-4 text-blue-600" size={36} />
            <h3 className="text-xl font-bold text-slate-800">Secure Platform</h3>
            <p className="mt-2 text-slate-600">
              A centralized platform for patients, doctors, and administrators.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home
