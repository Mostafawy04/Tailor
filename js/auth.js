/* ─────────────────────────────────────────────────────────
   auth.js — Authentication Logic (Google OAuth)
   ───────────────────────────────────────────────────────── */

const Auth = {
  user: null,

  // Called on app boot before Router
  async init() {
    const db = window._getSupabase?.();
    if (!db) {
      console.warn('[Auth] Supabase not configured. Auth disabled.');
      return null;
    }

    try {
      const { data: { session }, error } = await db.auth.getSession();
      if (error) throw error;
      this.user = session?.user || null;

      // Global Listener for Auth changes
      db.auth.onAuthStateChange((event, session) => {
        const prevUser = this.user;
        this.user = session?.user || null;
        
        if (event === 'SIGNED_IN' && !prevUser) {
          // Re-init store and navigate
          Store.init().then(() => {
            if (window.location.hash === '' || window.location.hash === '#login') {
              window.location.hash = 'dashboard';
            } else {
              window.location.reload();
            }
          });
        } 
        else if (event === 'SIGNED_OUT') {
          Store._cache.customers = []; // clear sensitive data
          window.location.hash = 'login';
        }
      });
      
      return this.user;
    } catch (err) {
      console.error('[Auth Init Error]', err);
      return null;
    }
  },

  async loginWithGoogle() {
    const db = window._getSupabase?.();
    if (!db) {
      Utils.showToast('لم يتم تجهيز الاتصال بقاعدة البيانات', 'danger');
      return;
    }
    document.getElementById('google-login-btn').classList.add('loading');
    
    // Redirects to Google, returns to the current URL
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname }
    });
    
    if (error) {
      console.error('Login error:', error);
      Utils.showToast('حدث خطأ أثناء تسجيل الدخول', 'danger');
      document.getElementById('google-login-btn').classList.remove('loading');
    }
  },

  async logout() {
    const db = window._getSupabase?.();
    if (!db) return;
    await db.auth.signOut();
  },
  
  // Render Login UI
  renderLogin() {
    const main = document.getElementById('main-content');
    if (!main) return;
    
    // Hide sidebar on login page
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.style.display = 'none';
    
    main.innerHTML = `
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-logo">✂️</div>
          <h1 class="auth-title">نظام الترزي الذكي</h1>
          <p class="auth-subtitle">سجل دخولك لإدارة ورشتك وعملائك في مساحة عمل خاصة وآمنة.</p>
          
          <button id="google-login-btn" class="btn btn-primary auth-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              <path d="M1 1h22v22H1z" fill="none"/>
            </svg>
            تسجيل الدخول باستخدام Google
          </button>
          
          <div style="margin: 1rem 0; color: var(--text-faint); font-size: 0.8rem; display: flex; align-items: center;">
            <hr style="flex:1; border-color: var(--border);"> <span style="padding: 0 10px;">أو</span> <hr style="flex:1; border-color: var(--border);">
          </div>
          
          <button id="google-signup-btn" class="btn btn-secondary auth-btn" style="margin-top: 0.5rem; background: var(--surface-bg); border: 2px solid var(--primary-10); color: var(--text-muted); font-weight: 500;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" style="margin-left:8px"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
            إنشاء حساب جديد مجاناً
          </button>
          
          <div class="auth-footer text-xs text-muted mt-2">
            جميع بيانتك مشفرة ومحفوظة بصلاحيات آمنة (RLS). لا يمكن لأي ترزي آخر الاطلاع على عملائك أو طلباتك.
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('google-login-btn').addEventListener('click', () => {
      this.loginWithGoogle();
    });
    document.getElementById('google-signup-btn').addEventListener('click', () => {
      this.loginWithGoogle(); // Google Auth handles both login & signup
    });
  },
  
  updateSidebarProfile() {
    const user = this.user;
    const profileContainer = document.getElementById('user-profile-widget');
    if (!profileContainer) return;
    
    if (user) {
      // Assuming Google Auth payload
      const name = user.user_metadata?.full_name || user.email;
      const avatar = user.user_metadata?.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name) + '&background=C8973F&color=fff';
      
      profileContainer.innerHTML = `
        <div class="user-widget">
          <img src="${avatar}" class="user-avatar" alt="User">
          <div class="user-info">
            <div class="user-name">${Utils.esc(name)}</div>
            <button id="logout-btn" class="user-logout">تسجيل الخروج</button>
          </div>
        </div>
      `;
      document.getElementById('logout-btn').addEventListener('click', () => this.logout());
    } else {
      profileContainer.innerHTML = '';
    }
  }
};
