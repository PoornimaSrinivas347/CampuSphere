import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let supabaseClient: SupabaseClient | undefined

export function isSupabaseConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
}

export function getSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    throw new Error('Supabase is not configured. Copy .env.example to .env.local and add your project URL and publishable key.')
  }

  if (!supabaseClient) {
    supabaseClient = createClient(url, publishableKey, {
      auth: {
        flowType: 'implicit',
        detectSessionInUrl: true,
      },
    })
  }

  return supabaseClient
}
