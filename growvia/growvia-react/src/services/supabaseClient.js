import { createClient } from '@supabase/supabase-js'

/**
 * Normalizes a Supabase project URL by removing accidental REST path suffixes
 * (such as `/rest/v1`) and trailing slashes.
 */
export function normalizeSupabaseUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return ''
  const trimmed = rawUrl.trim().replace(/\/+$/, '')
  if (!trimmed) return ''
  return trimmed.replace(/\/rest\/v1$/i, '')
}

function isPlaceholderValue(value) {
  const lower = String(value || '').toLowerCase()
  return (
    !lower ||
    lower.includes('your-project-ref') ||
    lower.includes('your-supabase-') ||
    lower.includes('<your-')
  )
}

function isLikelySecretKey(key) {
  const lower = String(key || '').toLowerCase()
  return lower.startsWith('sb_secret_') || lower.includes('service_role')
}

/**
 * Validates public Supabase client credentials without exposing key values.
 */
export function validateSupabaseConfig(rawUrl, rawAnonKey) {
  const normalizedUrl = normalizeSupabaseUrl(rawUrl)
  const anonKey = typeof rawAnonKey === 'string' ? rawAnonKey.trim() : ''
  const issues = []

  if (!normalizedUrl || isPlaceholderValue(normalizedUrl)) {
    issues.push('Missing or placeholder VITE_SUPABASE_URL.')
  } else {
    try {
      const parsed = new URL(normalizedUrl)
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        issues.push('VITE_SUPABASE_URL must use https:// or http://.')
      }
    } catch {
      issues.push('VITE_SUPABASE_URL is not a valid URL.')
    }
  }

  if (!anonKey || isPlaceholderValue(anonKey)) {
    issues.push('Missing or placeholder VITE_SUPABASE_ANON_KEY.')
  } else if (isLikelySecretKey(anonKey)) {
    issues.push('Refusing to initialize frontend client with a secret/service_role key.')
  }

  return {
    isValid: issues.length === 0,
    normalizedUrl,
    anonKey,
    issues,
  }
}

/**
 * Creates a Supabase client only when valid public credentials are provided.
 * Returns `{ client: null, isConfigured: false, issues }` in Demo Mode.
 */
export function createSupabaseClientSafely(rawUrl, rawAnonKey) {
  const validation = validateSupabaseConfig(rawUrl, rawAnonKey)
  if (!validation.isValid) {
    return {
      client: null,
      isConfigured: false,
      normalizedUrl: validation.normalizedUrl,
      issues: validation.issues,
    }
  }

  const client = createClient(validation.normalizedUrl, validation.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })

  return {
    client,
    isConfigured: true,
    normalizedUrl: validation.normalizedUrl,
    issues: [],
  }
}

const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}

const initialSetup = createSupabaseClientSafely(
  metaEnv.VITE_SUPABASE_URL,
  metaEnv.VITE_SUPABASE_ANON_KEY,
)

export const supabase = initialSetup.client
export const isSupabaseConfigured = initialSetup.isConfigured
export const supabaseConfigIssues = initialSetup.issues

/**
 * Minimal table-free connection verification using Auth session check.
 * Safe to run before database tables or schemas are created.
 */
export async function verifySupabaseConnection(client = supabase) {
  if (!client) {
    return {
      ok: false,
      mode: 'demo',
      sessionPresent: false,
      message: 'Supabase is not configured. Running in Demo Mode.',
    }
  }

  try {
    const { data, error } = await client.auth.getSession()
    if (error) {
      return {
        ok: false,
        mode: 'error',
        sessionPresent: false,
        message: error.message || 'Supabase Auth check returned an error.',
      }
    }

    return {
      ok: true,
      mode: 'live',
      sessionPresent: Boolean(data?.session),
      message: 'Supabase client initialized and Auth endpoint responded cleanly.',
    }
  } catch (err) {
    return {
      ok: false,
      mode: 'error',
      sessionPresent: false,
      message: err instanceof Error ? err.message : 'Unable to reach Supabase Auth endpoint.',
    }
  }
}
