/**
 * Reads safe public environment configuration.
 * Secret keys (such as GEMINI_API_KEY) must never be read or exposed in frontend code.
 */
export const envConfig = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  aiProxyUrl: import.meta.env.VITE_AI_PROXY_URL || '',
}

export const isSupabaseConfigured = Boolean(
  envConfig.supabaseUrl && envConfig.supabaseAnonKey,
)

export const isAiProxyConfigured = Boolean(envConfig.aiProxyUrl)
