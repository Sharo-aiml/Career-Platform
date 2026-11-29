import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  User,
} from 'lucide-react'
import { GrowviaLogo } from '../components/layout/GrowviaLogo'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  SuccessBanner,
} from '../components/ui'
import { useAuth } from '../context/useAuth'
import { validateSignupForm } from '../services/authUtils'

/**
 * Growvia Signup page backed by Supabase Auth, capturing student full name in user metadata.
 */
export function SignupPage() {
  const navigate = useNavigate()
  const { signUp, isSupabaseConfigured } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const check = validateSignupForm({ name, email, password })
    if (!check.valid) {
      setErrorMessage(check.message)
      return
    }

    setSubmitting(true)
    const result = await signUp({
      name: check.name,
      email: check.email,
      password,
    })
    setSubmitting(false)

    if (!result.ok) {
      setErrorMessage(result.error)
      return
    }

    if (result.requiresEmailConfirmation) {
      setSuccessMessage(
        `Account created for ${check.name}. Check your email (${check.email}) to verify your account, then sign in.`,
      )
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-10 px-4 sm:px-6">
      <div className="w-full max-w-[480px] space-y-5">
        {/* Centered Brand Header */}
        <div className="flex flex-col items-center text-center">
          <GrowviaLogo />
          <p className="mt-1.5 text-xs font-medium text-slate-500">
            Grow Your Skills. Shape Your Future.
          </p>
          <div className="mt-3.5">
            <Badge variant={isSupabaseConfigured ? 'teal' : 'amber'}>
              {isSupabaseConfigured ? 'Create Student Account' : 'Demo Mode Active'}
            </Badge>
          </div>
        </div>

        {/* Centered Signup Card */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-xl text-navy-900">Create your account</CardTitle>
            
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {!isSupabaseConfigured && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/80 space-y-2.5">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900">
                  <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Supabase credentials are not configured. Signup is disabled in Demo Mode, but
                    you can test all features without an account.
                  </span>
                </div>
                <Link to="/dashboard">
                  <Button variant="secondary" size="sm" icon={ArrowRight}>
                    Continue in Demo Mode
                  </Button>
                </Link>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs sm:text-sm text-rose-900 flex items-start gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="space-y-3">
                <SuccessBanner title="Verify your email" description={successMessage} />
                <Link to="/login">
                  <Button variant="primary" size="sm" icon={ArrowRight}>
                    Go to Sign In
                  </Button>
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-200 bg-white text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="teal"
                size="lg"
                loading={submitting}
                disabled={submitting || !isSupabaseConfigured}
                icon={ArrowRight}
                className="w-full"
              >
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
              <span>
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">
                  Sign in
                </Link>
              </span>
              <Link to="/" className="text-slate-500 hover:text-navy-900">
                View Design System
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
