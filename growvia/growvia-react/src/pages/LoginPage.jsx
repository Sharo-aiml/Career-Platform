import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  RefreshCw,
} from 'lucide-react'
import { GrowviaLogo } from '../components/layout/GrowviaLogo'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SuccessBanner,
} from '../components/ui'
import { useAuth } from '../context/useAuth'
import { validateLoginForm } from '../services/authUtils'

/**
 * Growvia Login page backed by Supabase Auth with email confirmation guidance and Demo Mode handling.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, resendConfirmationEmail, isSupabaseConfigured } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [resendSuccess, setResendSuccess] = useState('')

  const rawFrom = location.state?.from?.pathname
  const redirectTo =
    rawFrom && rawFrom !== '/login' && rawFrom !== '/signup' ? rawFrom : '/dashboard'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setResendSuccess('')
    setNeedsConfirmation(false)

    const check = validateLoginForm({ email, password })
    if (!check.valid) {
      setErrorMessage(check.message)
      return
    }

    setSubmitting(true)
    const result = await signIn({ email: check.email, password })
    setSubmitting(false)

    if (!result.ok) {
      setErrorMessage(result.error)
      setNeedsConfirmation(Boolean(result.needsEmailConfirmation))
      return
    }

    navigate(redirectTo, { replace: true })
  }

  const handleResendVerification = async () => {
    setErrorMessage('')
    setResendSuccess('')
    setResending(true)
    const result = await resendConfirmationEmail(email)
    setResending(false)

    if (!result.ok) {
      setErrorMessage(result.error)
      return
    }

    setResendSuccess(result.message)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Brand Context Panel */}
        <div className="lg:col-span-5 space-y-5">
          <GrowviaLogo showTagline />
          <div className="space-y-2.5">
            <Badge variant={isSupabaseConfigured ? 'teal' : 'amber'}>
              {isSupabaseConfigured ? 'Live Authentication' : 'Demo Mode Active'}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
              Welcome back to your career workspace
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in to continue your skill assessments, gap analysis, personalized roadmap, and
              portfolio proof.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Evidence-based skill profiles separated from self-reports</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Deterministic roadmaps prioritized around verified gaps</span>
            </li>
          </ul>
        </div>

        {/* Login Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle className="text-xl text-navy-900">Sign in to Growvia</CardTitle>
              <CardDescription>
                Enter your account email and password to access your dashboard.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {!isSupabaseConfigured && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/80 space-y-2.5">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900">
                  <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Supabase credentials are not configured. Authentication is inactive, so you can
                    explore the platform directly in Demo Mode.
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
                className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs sm:text-sm text-rose-900 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
                {needsConfirmation && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={RefreshCw}
                    loading={resending}
                    disabled={resending}
                    onClick={handleResendVerification}
                  >
                    {resending ? 'Sending...' : 'Resend Confirmation Email'}
                  </Button>
                )}
              </div>
            )}

            {resendSuccess && (
              <SuccessBanner title="Confirmation email sent" description={resendSuccess} />
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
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
                <label htmlFor="login-password" className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
              <span>
                New to Growvia?{' '}
                <Link to="/signup" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">
                  Create an account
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
