import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  HeartPulse,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Calendar,
} from 'lucide-react'
import { registerUser } from '../../services/authService'

// Registration validation schema
const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER'], {
      message: 'Gender is required',
    }),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

function Register() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    setErrorMessage('')
    setIsLoading(true)

    try {
      await registerUser({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
      })

      navigate('/login')
    } catch (error: any) {
      const responseData = error.response?.data
      if (responseData?.errors) {
        setErrorMessage(Object.values(responseData.errors).join(' • '))
      } else {
        setErrorMessage(
          responseData?.message ||
            'Registration failed. Please check your details and try again.'
        )
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent px-4 py-10">
      {/* Decorative background glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="animate-fade-up card-pop relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/60 backdrop-blur-md">
        {/* Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow-lg shadow-blue-500/25 transition-transform duration-300 hover:scale-105">
            <HeartPulse size={30} />
          </div>
          <h1 className="mt-4 bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            MediSync
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Create your patient account
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Full Name
            </label>
            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <User className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-blue-400" />
              <input
                type="text"
                placeholder="Enter your full name"
                {...register('fullName')}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-rose-400">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Email Address
            </label>
            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Mail className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-blue-400" />
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Phone Number
            </label>
            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Phone className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-blue-400" />
              <input
                type="tel"
                placeholder="10-digit phone number"
                {...register('phone')}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs font-medium text-rose-400">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* Date of Birth & Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Date of Birth
              </label>
              <div className="group relative flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-blue-400" />
                <input
                  type="date"
                  {...register('dateOfBirth')}
                  className="w-full bg-transparent px-2 py-2.5 text-sm text-slate-100 outline-none"
                />
              </div>
              {errors.dateOfBirth && (
                <p className="mt-1 text-xs font-medium text-rose-400">
                  {errors.dateOfBirth.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Gender
              </label>
              <select
                {...register('gender')}
                defaultValue=""
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition-all focus:border-blue-500 focus:bg-slate-800 focus:ring-4 focus:ring-blue-500/15"
              >
                <option value="" disabled className="bg-slate-900 text-slate-400">
                  Select gender
                </option>
                <option value="MALE" className="bg-slate-900 text-slate-100">
                  Male
                </option>
                <option value="FEMALE" className="bg-slate-900 text-slate-100">
                  Female
                </option>
                <option value="OTHER" className="bg-slate-900 text-slate-100">
                  Other
                </option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-xs font-medium text-rose-400">
                  {errors.gender.message}
                </p>
              )}
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Password
            </label>
            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Lock className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-blue-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                {...register('password')}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
              >
                {showPassword ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-rose-400">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Confirm Password
            </label>
            <div className="group flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 transition-all focus-within:border-blue-500 focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-blue-500/15">
              <Lock className="h-4 w-4 text-slate-400 transition-colors group-focus-within:text-blue-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                {...register('confirmPassword')}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
              >
                {showConfirmPassword ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs font-medium text-rose-400">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
              {errorMessage}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-pop w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-6 space-y-2 text-center text-sm">
          <p className="text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-400 transition-colors hover:text-teal-300 hover:underline"
            >
              Login here
            </Link>
          </p>
          <p>
            <Link
              to="/"
              className="text-slate-400 transition-colors hover:text-blue-400"
            >
              ← Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register