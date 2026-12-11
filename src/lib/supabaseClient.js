import { createClient } from '@supabase/supabase-js';

/**
 * Normalizes VITE_SUPABASE_URL so createClient always receives only the base
 * project origin (e.g. https://your-project.supabase.co) without any appended
 * /rest/v1, /auth/v1, or trailing path segments.
 */
function normalizeSupabaseUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return trimmed
      .replace(/\/(rest|auth|storage|realtime|functions)\/v1.*$/i, '')
      .replace(/\/+$/, '');
  }
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl);
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-ref') &&
  !supabaseAnonKey.includes('your-supabase-anon-key');

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
