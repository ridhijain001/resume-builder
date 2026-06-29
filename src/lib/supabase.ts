import { createClient } from '@supabase/supabase-js';

// Support both Vite browser environment variables (import.meta.env) 
// and Node server-side environment variables (process.env)
const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined;

const isValidUrl = (url: any): boolean => {
  if (typeof url !== 'string' || !url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
};

const getSupabaseUrl = (): string => {
  const candidates = [
    metaEnv?.VITE_SUPABASE_URL,
    metaEnv?.NEXT_PUBLIC_SUPABASE_URL,
    typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_URL : undefined,
    typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_URL : undefined,
  ];

  for (const url of candidates) {
    if (isValidUrl(url)) {
      return url as string;
    }
  }
  return 'https://bliqwuhaceozijybatoi.supabase.co';
};

const getSupabaseAnonKey = (): string => {
  const candidates = [
    metaEnv?.VITE_SUPABASE_ANON_KEY,
    metaEnv?.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY : undefined,
    typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_ANON_KEY : undefined,
  ];

  for (const key of candidates) {
    if (typeof key === 'string' && key.trim() !== '' && key !== 'undefined') {
      return key;
    }
  }
  return 'sb_publishable_DzyPwAi9_uAUhfM4q5NJGg_Odsln_HJ';
};

const supabaseUrl = getSupabaseUrl();
const supabaseAnonKey = getSupabaseAnonKey();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


