import { useCallback, useEffect, useMemo, useState } from 'react'
import { formatAuthError, isEmailNotConfirmedError } from '../services/authUtils'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient'
import { AuthContext } from './useAuth'

/**
 * Manages Supabase Auth session state with a single listener and clean unsubscribe.
 * Updates React state synchronously upon signIn/signUp/signOut to prevent route-guard races.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(isSupabaseConfigured && supabase))

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    let isMounted = true

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setSession(null)
          setUser(null)
        } else {
          setSession(data?.session ?? null)
          setUser(data?.session?.user ?? null)
        }
        setLoading(false)
      })
      .catch(() => {
        if (!isMounted) return
        setSession(null)
        setUser(null)
        setLoading(false)
      })

    const { data: subscriptionWrapper } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return
      setSession(nextSession ?? null)
      setUser(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      isMounted = false
      subscriptionWrapper?.subscription?.unsubscribe()
    }
  }, [])

  const signUp = useCallback(async ({ name, email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured. Authentication is unavailable in Demo Mode.',
      }
    }

    try {
      const emailRedirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            full_name: name,
            name,
          },
        },
      })

      if (error) {
        return { ok: false, error: formatAuthError(error) }
      }

      // Supabase returns identities: [] when signing up with an existing email while confirmation is enabled
      if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
        return {
          ok: false,
          error:
            'An account with this email already exists. Please sign in or check your inbox for the confirmation link.',
        }
      }

      if (data?.session && data?.user) {
        setSession(data.session)
        setUser(data.user)
        setLoading(false)
      }

      const requiresEmailConfirmation = Boolean(data?.user && !data?.session)
      return {
        ok: true,
        user: data?.user ?? null,
        session: data?.session ?? null,
        requiresEmailConfirmation,
      }
    } catch (err) {
      return { ok: false, error: formatAuthError(err) }
    }
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured. Authentication is unavailable in Demo Mode.',
      }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return {
          ok: false,
          error: formatAuthError(error),
          needsEmailConfirmation: isEmailNotConfirmedError(error),
        }
      }

      if (!data?.session || !data?.user) {
        return {
          ok: false,
          error: 'Sign in did not return an active session. Please verify your email and try again.',
        }
      }

      // Synchronously update Auth state so ProtectedRoute sees the session immediately on navigate()
      setSession(data.session)
      setUser(data.user)
      setLoading(false)

      return {
        ok: true,
        user: data.user,
        session: data.session,
      }
    } catch (err) {
      return {
        ok: false,
        error: formatAuthError(err),
        needsEmailConfirmation: isEmailNotConfirmedError(err),
      }
    }
  }, [])

  const resendConfirmationEmail = useCallback(async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured in Demo Mode.',
      }
    }

    const trimmedEmail = (email || '').trim()
    if (!trimmedEmail) {
      return { ok: false, error: 'Enter your email address first to resend verification.' }
    }

    try {
      const emailRedirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: trimmedEmail,
        options: { emailRedirectTo },
      })

      if (error) {
        return { ok: false, error: formatAuthError(error) }
      }

      return {
        ok: true,
        message: `Verification email resent to ${trimmedEmail}. Please check your inbox and spam folder.`,
      }
    } catch (err) {
      return { ok: false, error: formatAuthError(err) }
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setSession(null)
      setUser(null)
      return { ok: true }
    }

    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        return { ok: false, error: formatAuthError(error) }
      }
      setSession(null)
      setUser(null)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: formatAuthError(err) }
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      isAuthenticated: Boolean(isSupabaseConfigured && session && user),
      isSupabaseConfigured,
      signUp,
      signIn,
      resendConfirmationEmail,
      signOut,
    }),
    [user, session, loading, signUp, signIn, resendConfirmationEmail, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
