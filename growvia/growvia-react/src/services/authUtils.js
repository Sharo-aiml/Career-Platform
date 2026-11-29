/**
 * Pure authentication validation, safe error formatting, and display name helpers.
 * Never logs or returns passwords, access tokens, or refresh tokens.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginForm({ email, password }) {
  const trimmedEmail = (email || '').trim()
  if (!trimmedEmail) {
    return { valid: false, message: 'Please enter your email address.' }
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return { valid: false, message: 'Please enter a valid email address.' }
  }
  if (!password) {
    return { valid: false, message: 'Please enter your password.' }
  }
  return { valid: true, email: trimmedEmail }
}

export function validateSignupForm({ name, email, password }) {
  const trimmedName = (name || '').trim()
  const trimmedEmail = (email || '').trim()

  if (!trimmedName || trimmedName.length < 2) {
    return { valid: false, message: 'Please enter your full name (at least 2 characters).' }
  }
  if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
    return { valid: false, message: 'Please enter a valid email address.' }
  }
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long.' }
  }

  return { valid: true, name: trimmedName, email: trimmedEmail }
}

export function isEmailNotConfirmedError(error) {
  const code = String(error?.code || '').toLowerCase()
  const message = String(typeof error === 'string' ? error : error?.message || '').toLowerCase()
  return code === 'email_not_confirmed' || message.includes('email not confirmed')
}

export function formatAuthError(error) {
  const raw = typeof error === 'string' ? error : error?.message || ''
  const code = String(error?.code || '').toLowerCase()
  const lower = raw.toLowerCase()

  if (!lower) return 'Authentication could not be completed. Please try again.'
  if (isEmailNotConfirmedError(error)) {
    return 'Your email is not confirmed yet. Open the verification link sent to your inbox, or resend the confirmation email below.'
  }
  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return 'Incorrect email or password, or your account has not been confirmed yet.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Please sign in instead.'
  }
  if (lower.includes('email rate limit exceeded') || code === 'over_email_send_rate_limit') {
    return 'Supabase email rate limit reached. Wait a few minutes or disable "Confirm email" in Supabase Auth settings for local testing.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Network error reaching authentication service. Please check your connection.'
  }

  return raw
}

export function getStudentDisplayName(user, fallback = 'Alex') {
  if (!user) return fallback
  const metaName = user.user_metadata?.full_name || user.user_metadata?.name
  if (typeof metaName === 'string' && metaName.trim()) {
    return metaName.trim()
  }
  if (typeof user.email === 'string' && user.email.includes('@')) {
    return user.email.split('@')[0]
  }
  return 'Student'
}

export function getStudentFirstName(user, fallback = 'Alex') {
  const fullName = getStudentDisplayName(user, fallback)
  return fullName.split(/\s+/)[0] || fallback
}
