
import api from './api'

// Registration data
export interface RegisterData {
  fullName: string
  email: string
  phone: string
  password: string
}

// Login data
export interface LoginData {
  email: string
  password: string
}

// Login response based on MediSync project requirements
export interface AuthResponse {
  success: boolean
  message: string
  data: {
    token: string
    tokenType: string
    userId: number
    fullName: string
    email: string
    role: 'PATIENT' | 'DOCTOR' | 'SUPER_ADMIN'
  }
}

// Register API
export const registerUser = async (userData: RegisterData) => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

// Login API
export const loginUser = async (userData: LoginData) => {
  const response = await api.post<AuthResponse>('/auth/login', userData)
  return response.data
}
