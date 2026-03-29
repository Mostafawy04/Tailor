/* ─────────────────────────────────────────
   customers.js — Customer Directory
   ───────────────────────────────────────── */

const Customers = {
  _filter: 'all',
  _search: '',

  render() {
    this._filter = 'all';
    this._search = '';
    this._draw();
    this._bindSearch();
  },

  _draw() {
    let customers = Store.getAllCustomers();

    // Search filter
    if (this._search) {
      const q = this._search.toLowerCase();
      customers = customers.filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').includes(q) ||
        (c.notes || '').toLowerCase().includes(q)
      );
    }

    // Status filter
    if (this._filter !== 'all') {
      customers = customers.filter(c =>
        (c.orders || []).some(o => o.status === this._filter)
      );
    }

    const allCustomers = Store.getAllCustomers();
    const statusCounts = {};
    Utils.statusOptions().forEach(s => {
      statusCounts[s.value] = allCustomers.filter(c =>
        (c.orders || []).some(o => o.status === s.value)
      ).length;
    });

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="page-title">العملاء</h1>
            <p class="page-subtitle">${allCustomers.length} عميل مسجل في النظام</p>
          </div>
          <div class="page-header-actions">
            <a href="#new-customer" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              إضافة عميل
            </a>
          </div>
        </div>

        <!-- Search & Filter -->
        <div class="flex items-center gap-2 flex-wrap mb-3">
          <div class="search-bar" id="search-container">
            <span class="search-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </span>
            <input type="text" id="customer-search" placeholder="ابحث بالاسم أو الهاتف…" value="${Utils.esc(this._search)}" autocomplete="off" />
          </div>
          <div class="filter-tabs" id="filter-tabs">
            <button class="filter-tab ${this._filter === 'all' ? 'active' : ''}" data-filter="all">الكل (${allCustomers.length})</button>
            ${Utils.statusOptions().map(s => `
              <button class="filter-tab ${this._filter === s.value ? 'active' : ''}" data-filter="${s.value}">
                ${s.label} ${statusCounts[s.value] > 0 ? `(${statusCounts[s.value]})` : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Customer Grid -->
        ${customers.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <p>${this._search ? 'لا توجد نتائج للبحث' : 'لا يوجد عملاء بعد'}</p>
            ${!this._search ? `<a href="#new-customer" class="btn btn-primary">إضافة أول عميل</a>` : ''}
          </div>
        ` : `
          <div class="customers-grid" id="customers-grid">
            ${customers.map(c => this._customerCard(c)).join('')}
          </div>
        `}

      </div>
    `);

    this._bindFilters();
  },

  _customerCard(c) {
    const orders = c.orders || [];
    const balance = orders.reduce((s, o) => s + (o.balance || 0), 0);
    const activeOrders = orders.filter(o => o.status !== 'completed').length;
    const lastOrder = orders[0];
    const lastStatus = lastOrder ? Utils.statusLabel(lastOrder.status) : null;
    const hasBalance = balance > 0;
    const initials = Utils.initials(c.name);

    return `
      <div class="customer-card ${hasBalance ? 'has-balance' : ''}"
           onclick="window.location.hash='customer/${c.id}'"
           role="button" tabindex="0"
           aria-label="عرض ملف ${Utils.esc(c.name)}">
        <div class="customer-avatar">${initials}</div>
        <div class="customer-name">${Utils.esc(c.name)}</div>
        <div class="customer-phone">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.61 5 2 2 0 0 1 3.6 2.82h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 10.5a16 16 0 0 0 6 6l.95-1.95a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.5 17z"/></svg>
          ${Utils.esc(c.phone || '—')}
        </div>
        <div class="customer-meta">
          <div>
            ${lastStatus ? `<span class="badge ${lastStatus.class}">${lastStatus.label}</span>` : `<span class="badge badge-default">لا توجد طلبات</span>`}
          </div>
          <div class="flex flex-col" style="text-align:left">
            ${hasBalance
              ? `<span class="text-danger bold text-sm">${Utils.formatCurrency(balance)}</span><span class="text-xs text-muted">متبقي</span>`
              : orders.length > 0
                ? `<span class="text-success bold text-sm">✓ مسدد</span>`
                : ''
            }
          </div>
        </div>
        ${activeOrders > 0 ? `
          <div style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--border)">
            <span class="text-xs text-muted">${activeOrders} طلب نشط • ${orders.length} إجمالاً</span>
          </div>
        ` : orders.length > 0 ? `
          <div style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--border)">
            <span class="text-xs text-muted">${orders.length} طلب • آخر تعامل: ${Utils.formatDateShort(c.orders[0]?.createdAt)}</span>
          </div>
        ` : ''}
      </div>
    `;
  },

  _bindSearch() {
    // Already bound after render via _bindFilters
  },

  _bindFilters() {
    // Search input
    const searchInput = document.getElementById('customer-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this._search = e.target.value;
        this._redrawGrid();
      });
      // Auto-focus
      setTimeout(() => searchInput.focus(), 100);
    }

    // Filter tabs
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this._filter = tab.dataset.filter;
        this._redrawFiltersAndGrid();
      });
    });
  },

  _redrawFiltersAndGrid() {
    this._draw();
  },

  _redrawGrid() {
    let customers = Store.getAllCustomers();
    if (this._search) {
      const q = this._search.toLowerCase();
      customers = customers.filter(c =>
        c.name.toLowerCase().includes(q) || (c.phone || '').includes(q)
      );
    }
    if (this._filter !== 'all') {
      customers = customers.filter(c =>
        (c.orders || []).some(o => o.status === this._filter)
      );
    }
    const grid = document.getElementById('customers-grid');
    if (grid) {
      if (customers.length === 0) {
        grid.outerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>لا توجد نتائج</p></div>`;
      } else {
        grid.innerHTML = customers.map(c => this._customerCard(c)).join('');
        // Re-bind card clicks
      }
    }
  },
};
