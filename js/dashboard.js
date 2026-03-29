/* ─────────────────────────────────────────
   dashboard.js — Home Page
   ───────────────────────────────────────── */

const Dashboard = {
  render() {
    const customers = Store.getAllCustomers();
    const allOrders = customers.flatMap(c =>
      (c.orders || []).map(o => ({ ...o, customerName: c.name, customerId: c.id }))
    );

    const totalRevenue   = allOrders.reduce((s, o) => s + (o.totalCost || 0), 0);
    const totalPaid      = allOrders.reduce((s, o) => s + (o.paidAmount || 0), 0);
    const totalBalance   = allOrders.reduce((s, o) => s + (o.balance || 0), 0);
    const activeOrders   = allOrders.filter(o => o.status !== 'completed').length;

    const recentOrders = [...allOrders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    const customersWithBalance = customers.filter(c =>
      (c.orders || []).some(o => o.balance > 0)
    );

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Page Header -->
        <div class="page-header">
          <div>
            <h1 class="page-title">لوحة التحكم <span>✂</span></h1>
            <p class="page-subtitle">مرحباً بك — هذا ملخص نشاط المحل اليوم</p>
          </div>
          <div class="page-header-actions">
            <a href="#new-customer" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              عميل جديد
            </a>
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#C8973F1A,#C8973F33)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C8973F" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div class="stat-content">
              <div class="stat-value">${customers.length}</div>
              <div class="stat-label">إجمالي العملاء</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#4A7CC71A,#4A7CC733)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A7CC7" stroke-width="2"><path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z"/><path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/><path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z"/><path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z"/><path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z"/><path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/><path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z"/><path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z"/></svg>
            </div>
            <div class="stat-content">
              <div class="stat-value">${activeOrders}</div>
              <div class="stat-label">طلبات نشطة</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#52BC7B1A,#52BC7B33)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#52BC7B" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="font-size:1.1rem">${Utils.formatCurrency(totalPaid)}</div>
              <div class="stat-label">إجمالي المحصّل</div>
            </div>
          </div>

          <div class="stat-card ${totalBalance > 0 ? 'stat-card-danger' : ''}">
            <div class="stat-icon" style="background:linear-gradient(135deg,#E052521A,#E0525233)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E05252" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <div class="stat-content">
              <div class="stat-value ${totalBalance > 0 ? 'text-danger' : 'text-success'}" style="font-size:1.1rem">
                ${totalBalance > 0 ? Utils.formatCurrency(totalBalance) : '✓ لا يوجد'}
              </div>
              <div class="stat-label">رصيد المتأخرات</div>
            </div>
          </div>
        </div>

        <!-- Balance Alerts -->
        ${customersWithBalance.length > 0 ? `
        <div class="section alert-section">
          <div class="section-header">
            <h2 class="section-title">عملاء بأرصدة مستحقة</h2>
            <span class="badge badge-danger">${customersWithBalance.length} عميل</span>
          </div>
          <div class="alert-list">
            ${customersWithBalance.map(c => {
              const bal = (c.orders || []).reduce((s, o) => s + (o.balance || 0), 0);
              const active = (c.orders || []).filter(o => o.status !== 'completed').length;
              return `
                <div class="alert-item" onclick="window.location.hash='customer/${c.id}'" role="button" tabindex="0">
                  <div class="alert-customer">${Utils.esc(c.name)}</div>
                  <div class="alert-phone">📞 ${Utils.esc(c.phone)}</div>
                  ${active > 0 ? `<span class="badge badge-warning">${active} طلب نشط</span>` : ''}
                  <div class="alert-balance text-danger">المتبقي: ${Utils.formatCurrency(bal)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ` : `
        <div class="section">
          <div class="info-box">
            <div class="info-box-icon">✅</div>
            <div>
              <strong>جميع الحسابات مسددة</strong>
              <div class="text-muted text-sm mt-1">لا توجد أرصدة مستحقة على العملاء حالياً</div>
            </div>
          </div>
        </div>
        `}

        <!-- Recent Orders -->
        <div class="section">
          <div class="section-header">
            <h2 class="section-title">آخر الطلبات</h2>
            <a href="#customers" class="btn-link">عرض جميع العملاء ←</a>
          </div>

          ${recentOrders.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">✂️</div>
              <p>لا توجد طلبات حتى الآن</p>
              <a href="#new-customer" class="btn btn-primary">إضافة أول عميل</a>
            </div>
          ` : `
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>نوع القماش</th>
                    <th>الإجمالي</th>
                    <th>المدفوع</th>
                    <th>المتبقي</th>
                    <th>الحالة</th>
                    <th>التسليم</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentOrders.map(o => {
                    const st = Utils.statusLabel(o.status);
                    const overdue = o.status !== 'completed' && Utils.isOverdue(o.deliveryDate);
                    return `
                      <tr class="clickable-row" onclick="window.location.hash='customer/${o.customerId}'">
                        <td><strong>${Utils.esc(o.customerName)}</strong></td>
                        <td class="text-muted">${Utils.esc(o.fabricType || '—')}</td>
                        <td class="font-semibold">${Utils.formatCurrency(o.totalCost)}</td>
                        <td class="text-success">${Utils.formatCurrency(o.paidAmount)}</td>
                        <td class="${o.balance > 0 ? 'text-danger bold' : 'text-muted'}">
                          ${o.balance > 0 ? Utils.formatCurrency(o.balance) : '✓ مسدد'}
                        </td>
                        <td><span class="badge ${st.class}">${st.label}</span></td>
                        <td class="${overdue ? 'text-danger' : 'text-muted'}">
                          ${Utils.formatDateShort(o.deliveryDate)}
                          ${overdue ? ' ⚠️' : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

      </div>
    `);
  },
};
