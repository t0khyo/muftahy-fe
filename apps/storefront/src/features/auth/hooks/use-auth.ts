import { useContext } from 'react'
import { AuthContext, defaultAuthContextValue, type AuthContextValue } from '../context/auth-context'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  return context ?? defaultAuthContextValue
}
