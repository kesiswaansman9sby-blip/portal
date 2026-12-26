// =========================================================================
// KONFIGURASI SSO BERSAMA (WAJIB IDENTIK DI KEEMPAT APLIKASI)
// =========================================================================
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

// Penjaga halaman (otomatis lempar ke Portal SSO bila belum login / tidak punya role)
async function requireSsoAccess(appCode, allowedRoles = []) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    window.location.href = SMAN9_PORTAL_URL;
    return null;
  }

  const { data: ctx, error } = await sb.rpc('core_get_my_session_context');
  if (error || !ctx) {
    window.location.href = SMAN9_PORTAL_URL;
    return null;
  }

  const roles = (ctx.roles || []).filter(
    (r) => r.is_active && (r.app_code === 'all' || r.app_code === appCode)
  );
  const isSuper = roles.some(
    (r) => r.app_code === 'all' && String(r.role).toLowerCase() === 'admin'
  );
  const ok =
    isSuper ||
    (allowedRoles.length === 0
      ? roles.length > 0
      : roles.some((r) => allowedRoles.includes(String(r.role).toLowerCase())));

  if (!ok) {
    alert('Akun Anda belum memiliki hak akses untuk ' + appCode);
    window.location.href = SMAN9_PORTAL_URL;
    return null;
  }

  return {
    session,
    ctx,
    akun: ctx.akun,
    siswa: ctx.siswa,
    roles,
    isSuper,
    roleNames: roles.map((r) => String(r.role).toLowerCase()),
    kelasScopes: roles.filter((r) => r.scope_type === 'kelas' && r.scope_value).map((r) => r.scope_value),
    ekskulIds: roles.filter((r) => r.ekskul_id).map((r) => r.ekskul_id),
    ekskulNames: roles.filter((r) => r.ekskul_nama).map((r) => r.ekskul_nama)
  };
}

// Tombol kembali ke Portal SSO & Logout global
function backToPortal() { window.location.href = SMAN9_PORTAL_URL; }
async function logoutSso() {
  await sb.auth.signOut();
  window.location.href = SMAN9_PORTAL_URL;
}
