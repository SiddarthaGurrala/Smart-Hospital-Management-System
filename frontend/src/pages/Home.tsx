import { Link } from 'react-router-dom'
import { Activity, ArrowRight, CalendarCheck, HeartPulse, ShieldCheck } from 'lucide-react'

function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent">
      {/* Decorative background glow */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" />

      {/* Navbar */}
      <nav className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-6 py-4 shadow-lg shadow-slate-950/30 backdrop-blur-md sm:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          <div className="rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 p-2 text-white shadow-md shadow-blue-500/25 transition-all group-hover:shadow-lg group-hover:shadow-cyan-500/35">
            <HeartPulse size={24} className="transition-transform group-hover:scale-110" />
          </div>
          <span className="bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            MediSync
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-blue-400"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="btn-pop rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300 shadow-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Smart Hospital Management System
          </span>

          <h2 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-100 md:text-5xl lg:text-6xl">
            Better Healthcare,
            <span className="block bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">
              Connected Together.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
            MediSync makes healthcare management simpler by connecting
            patients, doctors, and hospital administrators through one platform.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="btn-pop group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25"
            >
              Get Started
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/login"
              className="btn-pop inline-flex items-center rounded-xl border border-slate-700 bg-slate-900/80 px-7 py-3.5 text-sm font-semibold text-slate-200 shadow-sm backdrop-blur-sm hover:border-blue-500/50 hover:text-blue-300"
            >
              Login
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div
            className="animate-fade-up card-pop group rounded-2xl border border-slate-800 bg-slate-900/80 p-7 shadow-lg shadow-slate-950/30 backdrop-blur-md"
            style={{ animationDelay: '0.08s' }}
          >
            <div className="mb-4 inline-flex rounded-xl bg-blue-500/15 p-3 text-blue-400 transition-colors group-hover:bg-blue-500 group-hover:text-white">
              <Activity size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Health Management</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Access your healthcare information in one place.
            </p>
          </div>

          <div
            className="animate-fade-up card-pop group rounded-2xl border border-slate-800 bg-slate-900/80 p-7 shadow-lg shadow-slate-950/30 backdrop-blur-md"
            style={{ animationDelay: '0.16s' }}
          >
            <div className="mb-4 inline-flex rounded-xl bg-teal-500/15 p-3 text-teal-400 transition-colors group-hover:bg-teal-500 group-hover:text-white">
              <CalendarCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Appointments</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Manage appointments with doctors easily.
            </p>
          </div>

          <div
            className="animate-fade-up card-pop group rounded-2xl border border-slate-800 bg-slate-900/80 p-7 shadow-lg shadow-slate-950/30 backdrop-blur-md sm:col-span-2"
            style={{ animationDelay: '0.24s' }}
          >
            <div className="mb-4 inline-flex rounded-xl bg-indigo-500/15 p-3 text-indigo-400 transition-colors group-hover:bg-indigo-500 group-hover:text-white">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Secure Platform</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              A centralized platform for patients, doctors, and administrators.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home