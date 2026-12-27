
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import {
  loginUser,
  type LoginData,
  type AuthResponse,
} from '../services/authService'

// User information
type AuthUser = Pick<
  AuthResponse['data'],
  'userId' | 'fullName' | 'email' | 'role'
>

// Context properties
interface AuthContextType {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  login: (credentials: LoginData) => Promise<AuthResponse>
  logout: () => void
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth Provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('token')
  )

  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) as AuthUser : null
  })

  // Login function
  const login = async (credentials: LoginData) => {
    const response = await loginUser(credentials)

    const { token, userId, fullName, email, role } = response.data

    const userData: AuthUser = {
      userId,
      fullName,
      email,
      role,
    }

    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))

    setToken(token)
    setUser(userData)

    return response
  }

  // Logout function
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
