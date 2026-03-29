/* ─────────────────────────────────────────────────────────
   supabase-client.js — Supabase SDK Initialization
   ─────────────────────────────────────────────────────────
   SETUP INSTRUCTIONS:
   1. Go to https://supabase.com and create a free project
   2. In your project: Settings → API
   3. Copy "Project URL" and "anon public" key
   4. Paste them below replacing the placeholder strings
   ───────────────────────────────────────────────────────── */

// ─── Your Supabase Credentials ─────────────────────────
const SUPABASE_URL      = 'https://uibhglwbdtrnqxatdmju.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpYmhnbHdiZHRybnF4YXRkbWp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3NDQyMTQsImV4cCI6MjA5MDMyMDIxNH0.yFHhF9wLNi4c3gJcrKbPlUAU-vZtnIwqiKny4cQ8iaA';

// ─── Initialize Supabase Client ─────────────────────────
// Uses the global `supabase` object provided by the CDN script in index.html
let _supabaseClient = null;

function getSupabase() {
  if (!_supabaseClient) {
    if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
      console.warn('[Tailor] Supabase credentials not set — falling back to localStorage.');
      return null;
    }
    // supabase.createClient is from the CDN-loaded @supabase/supabase-js v2
    _supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _supabaseClient;
}

// Export as global for use in store.js
window._getSupabase = getSupabase;
