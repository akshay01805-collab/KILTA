const SUPABASE_URL = "https://nimjxucvejstvmhogogw.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_QJ90Z6Uc7wUv47Pi3p8Pfw_WPjZ89bw";

window.kiltaSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage
    }
  }
);