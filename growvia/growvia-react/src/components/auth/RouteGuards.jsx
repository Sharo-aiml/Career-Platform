import { Navigate, useLocation } from 'react-router-dom'
import { LoadingState } from '../ui'
import { useAuth } from '../../context/useAuth'

/**
 * Protects student workspace routes when Supabase Auth is configured.
 * Allows seamless access in Demo Mode when Supabase env credentials are absent.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isSupabaseConfigured, loading } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured) {
    return children
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <LoadingState
          title="Verifying your session..."
          description="Connecting securely with Growvia authentication."
          className="max-w-md w-full"
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

/**
 * Prevents already authenticated users from revisiting Login or Signup pages.
 */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isSupabaseConfigured, loading } = useAuth()

  if (isSupabaseConfigured && loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <LoadingState
          title="Checking session..."
          description="Preparing your Growvia workspace."
          className="max-w-md w-full"
        />
      </div>
    )
  }

  if (isSupabaseConfigured && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
