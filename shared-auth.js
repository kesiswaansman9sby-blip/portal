const SMAN9_SUPABASE_URL = 'https://fknhtkvucpywesvjmcsp.supabase.co';
const SMAN9_SUPABASE_ANON_KEY = 'sb_publishable_PlpoCtMRK1b0cZow7aqWgQ_okHNGUvB';
const SMAN9_SSO_STORAGE_KEY = 'sman9_sso_auth_token';
const SMAN9_PORTAL_URL = '../portal/';

const sb = window.supabase.createClient(SMAN9_SUPABASE_URL, SMAN9_SUPABASE_ANON_KEY, {
  auth: {
    storageKey: SMAN9_SSO_STORAGE_KEY,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
