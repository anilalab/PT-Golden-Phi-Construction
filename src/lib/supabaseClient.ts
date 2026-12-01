import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get Supabase credentials from Vite environment or localStorage override
export const getSupabaseConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('gpc_supabase_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('gpc_supabase_anon_key') : null;

  const url = localUrl || envUrl;
  const anonKey = localKey || envKey;

  const isConfigured = Boolean(url && anonKey && url.startsWith('http') && !url.includes('your-project-id'));

  return { url, anonKey, isConfigured };
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      return null;
    }
  }
  return supabaseInstance;
};

export const setCustomSupabaseConfig = (url: string, anonKey: string) => {
  if (typeof window !== 'undefined') {
    if (url && anonKey) {
      localStorage.setItem('gpc_supabase_url', url);
      localStorage.setItem('gpc_supabase_anon_key', anonKey);
    } else {
      localStorage.removeItem('gpc_supabase_url');
      localStorage.removeItem('gpc_supabase_anon_key');
    }
    supabaseInstance = null;
  }
};
