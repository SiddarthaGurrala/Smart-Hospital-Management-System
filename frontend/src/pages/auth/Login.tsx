import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, HeartPulse, Lock, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      setApiError('')

      const response = await login(data)
      const role = response.data.role

      // Navigate according to the user's role
      if (role === 'PATIENT') {
        navigate('/patient/dashboard')
      } else if (role === 'DOCTOR') {
        navigate('/doctor/dashboard')
      } else if (role === 'SUPER_ADMIN') {
        navigate('/admin/dashboard')
      }
    } catch (error) {
      console.error('Login failed:', error)
      setApiError('Login failed. Please check your credentials or try again.')
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent px-4 py-10">
      {/* Decorative background glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="animate-fade-up card-pop relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/60 backdrop-blur-md">
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow-lg shadow-blue-500/25 transition-transform duration-300 hover:scale-105">
            <HeartPulse size={30} />
          </div>

          <h1 className="mt-4 bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            MediSync
          </h1>

          <p className="mt-1.5 text-sm text-slate-400">
            Welcome back! Please login to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Email Address
            </label>

            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Mail
                size={18}
                className="text-slate-400 transition-colors group-focus-within:text-blue-400"
              />

              <input
                type="email"
                placeholder="Enter your email"
                {...register('email')}
                className="w-full bg-transparent px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>

            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Password
            </label>

            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Lock
                size={18}
                className="text-slate-400 transition-colors group-focus-within:text-blue-400"
              />

              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                {...register('password')}
                className="w-full bg-transparent px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1.5 text-xs font-medium text-rose-400">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* API Error */}
          {apiError && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm font-medium text-rose-300">
              {apiError}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-pop w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-blue-400 transition-colors hover:text-teal-300 hover:underline"
          >
            Register here
          </Link>
        </p>

        <Link
          to="/"
          className="mt-4 block text-center text-sm text-slate-400 transition-colors hover:text-blue-400"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}

export default Login