/* ─────────────────────────────────────────
   ledger.js — Financial Ledger View
   ───────────────────────────────────────── */

const Ledger = {
  _filter: 'all',

  render() {
    this._filter = 'all';
    this._draw();
  },

  _draw() {
    const customers = Store.getAllCustomers();
    const allOrders = customers.flatMap(c =>
      (c.orders || []).map(o => ({ ...o, customerName: c.name, customerId: c.id, customerPhone: c.phone }))
    );

    // Aggregates
    const totalRevenue = allOrders.reduce((s, o) => s + (o.totalCost  || 0), 0);
    const totalPaid    = allOrders.reduce((s, o) => s + (o.paidAmount || 0), 0);
    const totalBalance = allOrders.reduce((s, o) => s + (o.balance    || 0), 0);

    // Filter
    let filtered = allOrders;
    if (this._filter === 'pending')   filtered = allOrders.filter(o => o.balance > 0);
    if (this._filter === 'settled')   filtered = allOrders.filter(o => o.balance === 0);
    if (this._filter === 'active')    filtered = allOrders.filter(o => o.status !== 'completed');

    // Sort descending by date
    filtered = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Per-customer summary for the bottom
    const customerSummaries = customers.map(c => {
      const orders = c.orders || [];
      const tc = orders.reduce((s, o) => s + (o.totalCost  || 0), 0);
      const tp = orders.reduce((s, o) => s + (o.paidAmount || 0), 0);
      const tb = orders.reduce((s, o) => s + (o.balance    || 0), 0);
      return { ...c, tc, tp, tb };
    }).filter(c => c.tc > 0);

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="page-title">السجل المالي</h1>
            <p class="page-subtitle">ملخص جميع الطلبات والمدفوعات</p>
          </div>
          <div class="page-header-actions">
            <button class="btn btn-secondary" id="print-ledger" onclick="window.print()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              طباعة
            </button>
          </div>
        </div>

        <!-- Summary Cards -->
        <div class="ledger-summary">
          <div class="ledger-card" style="border-color:var(--border-light)">
            <div class="ledger-card-value">${Utils.formatCurrency(totalRevenue)}</div>
            <div class="ledger-card-label">إجمالي قيمة الطلبات</div>
            <div class="text-xs text-faint mt-1">${allOrders.length} طلب • ${customers.length} عميل</div>
          </div>
          <div class="ledger-card" style="border-color:#52BC7B30">
            <div class="ledger-card-value text-success">${Utils.formatCurrency(totalPaid)}</div>
            <div class="ledger-card-label">إجمالي المحصّل</div>
            <div class="text-xs text-faint mt-1">
              ${totalRevenue > 0 ? Math.round((totalPaid / totalRevenue) * 100) : 0}% من الإجمالي
            </div>
          </div>
          <div class="ledger-card" style="border-color:${totalBalance > 0 ? '#E0525230' : '#52BC7B30'}">
            <div class="ledger-card-value ${totalBalance > 0 ? 'text-danger' : 'text-success'}">
              ${totalBalance > 0 ? Utils.formatCurrency(totalBalance) : '✓ لا يوجد'}
            </div>
            <div class="ledger-card-label">إجمالي المتأخرات</div>
            ${totalBalance > 0 ? `
              <div class="text-xs text-faint mt-1">
                ${customers.filter(c => (c.orders||[]).some(o=>o.balance>0)).length} عميل لديهم رصيد
              </div>
            ` : '<div class="text-xs text-success mt-1">جميع الحسابات مسددة ✅</div>'}
          </div>
        </div>

        <!-- Progress -->
        ${totalRevenue > 0 ? `
          <div class="section" style="margin-bottom:1.5rem">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-sm font-bold">نسبة التحصيل الكلية</span>
              <span class="text-sm text-primary font-bold">${Math.round((totalPaid / totalRevenue) * 100)}%</span>
            </div>
            <div class="progress-bar" style="height:10px">
              <div class="progress-fill" style="width:${Math.round((totalPaid/totalRevenue)*100)}%;background:linear-gradient(90deg,var(--primary),var(--success))"></div>
            </div>
          </div>
        ` : ''}

        <!-- Filter Tabs -->
        <div class="flex items-center gap-2 flex-wrap mb-3">
          <div class="filter-tabs">
            <button class="filter-tab ${this._filter==='all'?'active':''}"     data-lf="all">    الكل (${allOrders.length})</button>
            <button class="filter-tab ${this._filter==='pending'?'active':''}" data-lf="pending">برصيد متبقي (${allOrders.filter(o=>o.balance>0).length})</button>
            <button class="filter-tab ${this._filter==='settled'?'active':''}" data-lf="settled">مسددة (${allOrders.filter(o=>o.balance===0).length})</button>
            <button class="filter-tab ${this._filter==='active'?'active':''}"  data-lf="active"> نشطة (${allOrders.filter(o=>o.status!=='completed').length})</button>
          </div>
        </div>

        <!-- Orders Table -->
        <div class="section">
          ${filtered.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">📊</div>
              <p>لا توجد سجلات</p>
            </div>
          ` : `
            <div class="table-wrapper ledger-table">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>نوع القماش</th>
                    <th>القماش</th>
                    <th>الخياطة</th>
                    <th>الإجمالي</th>
                    <th>المدفوع</th>
                    <th>المتبقي</th>
                    <th>الحالة</th>
                    <th>التسليم</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(o => {
                    const st = Utils.statusLabel(o.status);
                    const overdue = o.status !== 'completed' && Utils.isOverdue(o.deliveryDate);
                    return `
                      <tr class="clickable-row" onclick="window.location.hash='customer/${o.customerId}'">
                        <td>
                          <div class="font-bold">${Utils.esc(o.customerName)}</div>
                          <div class="text-xs text-muted">${Utils.esc(o.customerPhone || '')}</div>
                        </td>
                        <td class="text-muted">${Utils.esc(o.fabricType || '—')}</td>
                        <td>${Utils.formatCurrency(o.fabricCost)}</td>
                        <td>${Utils.formatCurrency(o.tailoringFee)}</td>
                        <td class="font-bold">${Utils.formatCurrency(o.totalCost)}</td>
                        <td class="text-success font-bold">${Utils.formatCurrency(o.paidAmount)}</td>
                        <td class="balance-cell ${o.balance > 0 ? 'text-danger' : 'text-muted'}">
                          ${o.balance > 0 ? Utils.formatCurrency(o.balance) : '✓'}
                        </td>
                        <td><span class="badge ${st.class}">${st.label}</span></td>
                        <td class="${overdue ? 'text-danger' : 'text-muted'} text-sm">
                          ${Utils.formatDateShort(o.deliveryDate)}${overdue ? ' ⚠️' : ''}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
                <tfoot>
                  <tr style="background:var(--surface-2);font-weight:700">
                    <td colspan="4" class="text-muted" style="padding:0.875rem 1rem">المجموع (${filtered.length} طلب)</td>
                    <td>${Utils.formatCurrency(filtered.reduce((s,o)=>s+(o.totalCost||0),0))}</td>
                    <td class="text-success">${Utils.formatCurrency(filtered.reduce((s,o)=>s+(o.paidAmount||0),0))}</td>
                    <td class="${filtered.reduce((s,o)=>s+(o.balance||0),0)>0?'text-danger':'text-muted'}">
                      ${Utils.formatCurrency(filtered.reduce((s,o)=>s+(o.balance||0),0))}
                    </td>
                    <td colspan="2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          `}
        </div>

        <!-- Per-Customer Summary -->
        ${customerSummaries.length > 0 ? `
          <div class="section">
            <div class="section-header">
              <h2 class="section-title">ملخص حسب العميل</h2>
            </div>
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>الهاتف</th>
                    <th>عدد الطلبات</th>
                    <th>الإجمالي</th>
                    <th>المدفوع</th>
                    <th>المتبقي</th>
                    <th>الحالة المالية</th>
                  </tr>
                </thead>
                <tbody>
                  ${customerSummaries
                    .sort((a, b) => b.tb - a.tb)
                    .map(c => `
                      <tr class="clickable-row" onclick="window.location.hash='customer/${c.id}'">
                        <td><strong>${Utils.esc(c.name)}</strong></td>
                        <td class="text-muted">${Utils.esc(c.phone || '—')}</td>
                        <td class="text-muted">${(c.orders||[]).length} طلب</td>
                        <td class="font-bold">${Utils.formatCurrency(c.tc)}</td>
                        <td class="text-success">${Utils.formatCurrency(c.tp)}</td>
                        <td class="${c.tb > 0 ? 'text-danger bold' : 'text-muted'}">
                          ${c.tb > 0 ? Utils.formatCurrency(c.tb) : '✓ مسدد'}
                        </td>
                        <td>
                          <span class="badge ${c.tb > 0 ? 'badge-danger' : 'badge-success'}">
                            ${c.tb > 0 ? 'رصيد متبقي' : 'مسدد بالكامل'}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

      </div>
    `);

    // Bind filter tabs
    document.querySelectorAll('[data-lf]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._filter = btn.dataset.lf;
        this._draw();
      });
    });
  },
};
