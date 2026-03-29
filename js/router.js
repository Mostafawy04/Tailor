/* ─────────────────────────────────────────
   router.js — Hash-based SPA Router
   MUST be loaded last.
   ───────────────────────────────────────── */

const Router = {
  init() {
    // NavigatiOn events
    window.addEventListener('hashchange', () => this._navigate());

    // Sidebar mobile toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar    = document.getElementById('sidebar');
    const overlay    = document.getElementById('sidebar-overlay');

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        const isOpen = sidebar.classList.toggle('open');
        overlay.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', isOpen);
      });
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        menuToggle?.setAttribute('aria-expanded', 'false');
      });
    }

    // Nav item clicks — close sidebar on mobile
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay?.classList.remove('active');
      });
    });

    // Set current date in sidebar footer
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
      dateEl.textContent = new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      }).format(new Date());
    }

    // Update customer count badge
    this._updateBadge();

    // Initial navigation
    this._navigate();
  },

  _navigate() {
    // 2. Parse Route
    const hash = window.location.hash.slice(1) || 'dashboard';
    const parts = hash.split('/');
    const route = parts[0];
    const id    = parts[1];
    const id2   = parts[2];

    // Auth Guard
    if (!Auth.user && route !== 'login') {
      window.location.hash = 'login';
      return;
    }
    if (Auth.user && route === 'login') {
      window.location.hash = 'dashboard';
      return;
    }

    // Auth Sidebar Profile Update
    if (Auth.user) {
      Auth.updateSidebarProfile();
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) sidebar.style.display = 'flex';
    }

    const page  = route;
    const p1    = id;
    const p2    = id2;

    this._setActiveNav(page);
    this._updateBadge();

    try {
      if (hash === 'login') { Auth.renderLogin(); }
      else if (page === 'dashboard') { Dashboard.render(); }
      else if (page === 'customers') { Customers.render(); }
      else if (page === 'new-customer') { CustomerForm.render(); }
      else if (page === 'customer') { CustomerDetail.render(p1); }
      else if (page === 'edit-customer') { CustomerForm.render(p1); }
      else if (page === 'new-order') { OrderForm.render(p1); }
      else if (page === 'edit-order') { OrderForm.renderEdit(p1, p2); }
      else if (page === 'ledger') { Ledger.render(); }
      else if (page === 'settings') { Settings.render(); }
      else { Dashboard.render(); }
    } catch (err) {
      console.error('Route error:', err);
      Utils.setContent('main-content', '<div style="padding:2rem">حدث خطأ في عرض الصفحة. يرجى التحديث.</div>');
    }

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  _setActiveNav(page) {
    // Map sub-pages to their parent nav item
    const navMap = {
      dashboard:     'dashboard',
      customers:     'customers',
      customer:      'customers',
      'new-customer':'new-customer',
      'edit-customer':'customers',
      'new-order':   'customers',
      'edit-order':  'customers',
      ledger:        'ledger',
      settings:      'settings',
    };

    const active = navMap[page] || page;

    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === active);
    });
  },

  _updateBadge() {
    const badge = document.getElementById('customers-count');
    if (badge) {
      const count = Store.getAllCustomers().length;
      badge.textContent = count > 0 ? count : '';
    }
  },
};

// ── Boot ──
document.addEventListener('DOMContentLoaded', async () => {
  // Show cloud loading state while Supabase initialises
  const main = document.getElementById('main-content');
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.style.display = 'none'; // hide until auth verified
  
  if (main) {
    main.innerHTML = `
      <div class="page-loading">
        <div class="spinner"></div>
        <p>جارٍ تحميل البيانات…</p>
      </div>
    `;
  }

  // Init Auth first
  try {
    await Auth.init();
    
    // If logged in, load Store
    if (Auth.user) {
      await Store.init();
    }
  } catch (err) {
    console.error('[Boot] Error:', err);
  }

  // Boot the router
  Router.init();
});
