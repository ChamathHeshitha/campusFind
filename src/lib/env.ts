const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const isPlaceholderUrl =
  !rawSupabaseUrl ||
  rawSupabaseUrl.includes('your-project-id') ||
  !rawSupabaseUrl.startsWith('http');

const isPlaceholderKey =
  !rawSupabaseAnonKey || rawSupabaseAnonKey.includes('your-supabase-anon-key');

export const env = {
  supabaseUrl: rawSupabaseUrl,
  supabaseAnonKey: rawSupabaseAnonKey,
  isSupabaseConfigured: !isPlaceholderUrl && !isPlaceholderKey,
} as const;
