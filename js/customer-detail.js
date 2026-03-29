/* ─────────────────────────────────────────
   customer-detail.js — Customer Profile View
   ───────────────────────────────────────── */

const CustomerDetail = {
  render(customerId) {
    const customer = Store.getCustomerById(customerId);
    if (!customer) {
      Utils.setContent('main-content', `
        <div class="page-content">
          <div class="empty-state">
            <div class="empty-icon">❌</div>
            <p>العميل غير موجود</p>
            <a href="#customers" class="btn btn-primary">العودة للعملاء</a>
          </div>
        </div>
      `);
      return;
    }

    const orders = customer.orders || [];
    const totalCost   = orders.reduce((s, o) => s + (o.totalCost   || 0), 0);
    const totalPaid   = orders.reduce((s, o) => s + (o.paidAmount  || 0), 0);
    const totalBalance= orders.reduce((s, o) => s + (o.balance     || 0), 0);
    const missing     = Utils.validateMeasurements(customer.measurements || {});
    const initials    = Utils.initials(customer.name);

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Back -->
        <div class="mb-2">
          <a href="#customers" class="btn btn-ghost btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            العودة للعملاء
          </a>
        </div>

        <!-- Customer Header -->
        <div class="detail-header">
          <div class="detail-avatar">${initials}</div>
          <div class="detail-info">
            <div class="detail-name">${Utils.esc(customer.name)}</div>
            <div class="detail-phone">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.61 5 2 2 0 0 1 3.6 2.82h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 10.5a16 16 0 0 0 6 6l.95-1.95a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.5 17z"/></svg>
              ${Utils.esc(customer.phone || '—')}
            </div>
            ${customer.notes ? `<div class="text-sm text-muted mt-1" style="max-width:500px">💬 ${Utils.esc(customer.notes)}</div>` : ''}
            <div class="text-xs text-faint mt-1">
              عميل منذ ${Utils.formatDate(customer.createdAt)} •
              وحدة القياس: ${customer.unit === 'cm' ? 'سنتيمتر (cm)' : 'إنش (in)'}
            </div>
          </div>
          <div class="detail-actions">
            <a href="#new-order/${customer.id}" class="btn btn-primary btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              طلب جديد
            </a>
            <a href="#edit-customer/${customer.id}" class="btn btn-secondary btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              تعديل البيانات
            </a>
            <button class="btn btn-danger btn-sm" id="delete-customer-btn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              حذف
            </button>
          </div>
        </div>

        <!-- Financial Summary -->
        <div class="section">
          <h2 class="section-title">الملخص المالي</h2>
          <div class="ledger-summary">
            <div class="ledger-card">
              <div class="ledger-card-value">${Utils.formatCurrency(totalCost)}</div>
              <div class="ledger-card-label">إجمالي الطلبات</div>
            </div>
            <div class="ledger-card">
              <div class="ledger-card-value text-success">${Utils.formatCurrency(totalPaid)}</div>
              <div class="ledger-card-label">إجمالي المدفوع</div>
            </div>
            <div class="ledger-card">
              <div class="ledger-card-value ${totalBalance > 0 ? 'text-danger' : 'text-success'}">
                ${totalBalance > 0 ? Utils.formatCurrency(totalBalance) : '✓ مسدد'}
              </div>
              <div class="ledger-card-label">الرصيد المتبقي</div>
            </div>
          </div>

          ${totalBalance > 0 ? `
            <div class="mt-2">
              <div class="text-xs text-muted mb-1">نسبة السداد</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${Math.round((totalPaid/totalCost)*100)}%;background:linear-gradient(90deg,var(--primary),var(--success))"></div>
              </div>
              <div class="text-xs text-muted mt-1">${Math.round((totalPaid/totalCost)*100)}% مسدد</div>
            </div>
          ` : ''}
        </div>

        <!-- Quick Financial Entry -->
        <div class="section" style="background: var(--surface-2); border: 1px solid var(--border);">
          <div class="section-header">
            <h2 class="section-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="display:inline-block;vertical-align:bottom;margin-left:0.25rem"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              إضافة حسـاب / تكلفة شغل
            </h2>
          </div>
          <div class="form-grid form-grid-3">
            <div class="form-group">
              <label class="form-label" for="quick-cost">تكلفة الشغل الإجمالية <span class="required">*</span></label>
              <input type="text" inputmode="decimal" pattern="[0-9.]*" id="quick-cost" class="form-input" placeholder="0" />
            </div>
            <div class="form-group">
              <label class="form-label" for="quick-paid">المبلغ المدفوع</label>
              <input type="text" inputmode="decimal" pattern="[0-9.]*" id="quick-paid" class="form-input" placeholder="0" />
            </div>
            <div class="form-group">
              <label class="form-label">المتبقي</label>
              <div class="form-input" style="background:var(--bg);display:flex;align-items:center;font-weight:bold" id="quick-balance">0</div>
            </div>
          </div>
          
          <div class="form-group mt-2">
            <label class="form-label" for="quick-notes">تفاصيل أو ملاحظات (اختياري)</label>
            <input type="text" id="quick-notes" class="form-input" placeholder="مثال: حساب قماش، مسحوبات، أو تفصيل عباية..." />
          </div>

          <div class="mt-3">
            <button class="btn btn-primary" id="btn-quick-save">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              حفظ وتسجيل الحساب
            </button>
            <div id="quick-error" class="form-error mt-2"></div>
          </div>
        </div>

        <!-- Missing Measurements Alert -->
        ${missing.length > 0 ? `
          <div class="section">
            <div class="info-box" style="border-color:#E0525230;background:var(--danger-10)">
              <div class="info-box-icon">⚠️</div>
              <div>
                <strong class="text-danger">قياسات ناقصة</strong>
                <div class="text-sm text-muted mt-1">
                  الحقول الآتية مطلوبة وغير مكتملة:
                  <strong class="text-danger"> ${missing.map(k => Utils.measurementLabel(k)).join(' • ')}</strong>
                </div>
                <a href="#edit-customer/${customer.id}" class="btn btn-sm btn-danger" style="margin-top:0.75rem">تكملة القياسات</a>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Measurements -->
        <div class="section">
          <div class="section-header">
            <h2 class="section-title">المقاسات</h2>
            <span class="badge badge-default">${customer.unit === 'cm' ? 'سنتيمتر' : 'إنش'}</span>
          </div>
          <div class="form-section">
            <div class="form-section-body">
              <div class="measurements-display">
                ${Utils.measurementFields.map(f => {
                  const val = (customer.measurements || {})[f.key];
                  const isEmpty = !val || Number(val) === 0;
                  return `
                    <div class="measurement-cell ${isEmpty && f.required ? 'missing' : ''}">
                      <div class="measurement-cell-label">${f.label}${f.required ? ' *' : ''}</div>
                      <div class="measurement-cell-value ${isEmpty ? 'empty' : ''}">
                        ${isEmpty ? '—' : val}
                      </div>
                      ${!isEmpty ? `<div class="measurement-cell-unit">${customer.unit}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
              ${(customer.measurements || {}).measurement_notes ? `
                <div class="mt-2 p-2" style="background:var(--surface-2);border-radius:var(--r-sm)">
                  <div class="text-xs text-muted mb-1 font-bold">ملاحظات القياسات</div>
                  <div class="text-sm">${Utils.esc(customer.measurements.measurement_notes)}</div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- Orders -->
        <div class="section">
          <div class="section-header">
            <h2 class="section-title">سجل الطلبات (${orders.length})</h2>
            <a href="#new-order/${customer.id}" class="btn btn-primary btn-sm">
              + طلب جديد
            </a>
          </div>

          ${orders.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">📋</div>
              <p>لا توجد طلبات لهذا العميل</p>
              <a href="#new-order/${customer.id}" class="btn btn-primary">إضافة طلب</a>
            </div>
          ` : orders.map((o, idx) => this._orderCard(o, customer, idx)).join('')}
        </div>

      </div>
    `);

    // Bind Quick Financial Entry
    const qCost = document.getElementById('quick-cost');
    const qPaid = document.getElementById('quick-paid');
    const qBal  = document.getElementById('quick-balance');
    const qBtn  = document.getElementById('btn-quick-save');
    const qErr  = document.getElementById('quick-error');

    const updateQBal = () => {
      const c = Number(qCost.value) || 0;
      const p = Number(qPaid.value) || 0;
      qBal.textContent = Utils.formatCurrency(c - p);
      qBal.style.color = (c - p) >= 0 ? '' : 'var(--danger)';
    };

    if (qCost && qPaid) {
      qCost.addEventListener('input', updateQBal);
      qPaid.addEventListener('input', updateQBal);
    }

    if (qBtn) {
      qBtn.addEventListener('click', async () => {
        const cost = Number(qCost.value) || 0;
        const paid = Number(qPaid.value) || 0;
        const notes = document.getElementById('quick-notes').value.trim();
        
        if (cost <= 0) {
          qErr.textContent = 'يرجى إدخال تكلفة الشغل أكبر من صفر';
          qErr.style.display = 'block';
          return;
        }

        qBtn.disabled = true;
        qBtn.textContent = 'جارٍ الحفظ...';
        qErr.style.display = 'none';

        try {
          const payload = {
            fabricCost: 0,
            tailoringFee: cost,
            paidAmount: paid,
            status: 'completed', // standalone generic finance log
            fabricType: notes || 'حساب إضافي / تكلفة شغل',
            designNotes: ''
          };
          await Store.createOrder(customer.id, payload);
          Utils.showToast('تم تسجيل الحساب بنجاح', 'success');
          CustomerDetail.render(customer.id); // Refresh page
        } catch (err) {
          console.error('[Quick Save] error:', err);
          qErr.textContent = 'حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.';
          qErr.style.display = 'block';
          qBtn.disabled = false;
          qBtn.innerHTML = 'حفظ وتسجيل الحساب';
        }
      });
    }

    // Bind delete customer
    const deleteBtn = document.getElementById('delete-customer-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        Utils.confirm(
          `هل تريد حذف عميل "${customer.name}" وجميع طلباته؟`,
          async () => {
            try {
              await Store.deleteCustomer(customer.id);
              Utils.showToast('تم حذف العميل بنجاح', 'success');
              window.location.hash = 'customers';
            } catch (err) {
              console.error(err);
              Utils.showToast('حدث خطأ أثناء החذف', 'danger');
            }
          },
          { title: 'حذف العميل', icon: '🗑️', confirmLabel: 'حذف نهائي', sub: 'لا يمكن التراجع عن هذا الإجراء' }
        );
      });
    }

    // Bind payment buttons
    document.querySelectorAll('.pay-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.orderId;
        const order = orders.find(o => o.id === orderId);
        if (order) this._showPaymentModal(customer, order);
      });
    });

    // Bind order delete buttons
    document.querySelectorAll('.delete-order-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const orderId = btn.dataset.orderId;
        const order = orders.find(o => o.id === orderId);
        Utils.confirm(
          `هل تريد حذف هذا الطلب؟`,
          async () => {
            try {
              await Store.deleteOrder(customer.id, orderId);
              Utils.showToast('تم حذف الطلب', 'success');
              CustomerDetail.render(customer.id);
            } catch (err) {
              console.error(err);
              Utils.showToast('حدث خطأ أثناء الحذف', 'danger');
            }
          },
          { title: 'حذف الطلب', icon: '🗑️', confirmLabel: 'حذف', sub: `${order?.fabricType || ''}` }
        );
      });
    });
  },

  _orderCard(order, customer, idx) {
    const st = Utils.statusLabel(order.status);
    const overdue = order.status !== 'completed' && Utils.isOverdue(order.deliveryDate);
    const paidPct = order.totalCost > 0 ? Math.round((order.paidAmount / order.totalCost) * 100) : 0;
    const payments = order.payments || [];

    return `
      <div class="order-card ${order.balance > 0 ? 'has-balance' : ''}">
        <!-- Header -->
        <div class="order-card-header">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-muted text-sm">طلب #${idx + 1}</span>
            <strong>${Utils.esc(order.fabricType || 'طلب بدون اسم')}</strong>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge ${st.class}">${st.icon} ${st.label}</span>
            ${overdue ? '<span class="badge badge-danger">⚠️ متأخر</span>' : ''}
            <a href="#edit-order/${customer.id}/${order.id}" class="btn btn-ghost btn-sm" title="تعديل">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </a>
            <button class="btn btn-ghost btn-sm delete-order-btn" data-order-id="${order.id}" title="حذف">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
            </button>
          </div>
        </div>

        <!-- Body — Financial Details -->
        <div class="order-card-body">
          <div class="order-meta-item">
            <div class="order-meta-label">تكلفة القماش</div>
            <div class="order-meta-value">${Utils.formatCurrency(order.fabricCost)}</div>
          </div>
          <div class="order-meta-item">
            <div class="order-meta-label">أجرة الخياطة</div>
            <div class="order-meta-value">${Utils.formatCurrency(order.tailoringFee)}</div>
          </div>
          <div class="order-meta-item">
            <div class="order-meta-label">الإجمالي</div>
            <div class="order-meta-value font-bold">${Utils.formatCurrency(order.totalCost)}</div>
          </div>
          <div class="order-meta-item">
            <div class="order-meta-label">المدفوع</div>
            <div class="order-meta-value text-success">${Utils.formatCurrency(order.paidAmount)}</div>
          </div>
          <div class="order-meta-item">
            <div class="order-meta-label">المتبقي</div>
            <div class="order-meta-value ${order.balance > 0 ? 'text-danger' : 'text-success'}">
              ${order.balance > 0 ? Utils.formatCurrency(order.balance) : '✓ مسدد'}
            </div>
          </div>
          <div class="order-meta-item">
            <div class="order-meta-label">تاريخ التسليم</div>
            <div class="order-meta-value ${overdue ? 'text-danger' : ''} text-base">${Utils.formatDateShort(order.deliveryDate)}</div>
          </div>
        </div>

        <!-- Progress -->
        ${order.totalCost > 0 ? `
          <div style="padding:0 1.25rem 0.75rem">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs text-muted">نسبة السداد</span>
              <span class="text-xs font-bold ${paidPct === 100 ? 'text-success' : 'text-warning'}">${paidPct}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${paidPct}%;background:${paidPct === 100 ? 'var(--success)' : 'linear-gradient(90deg,var(--primary),var(--warning))'}"></div>
            </div>
          </div>
        ` : ''}

        <!-- Design Notes -->
        ${order.designNotes ? `
          <div style="padding:0.75rem 1.25rem;border-top:1px solid var(--border);background:var(--surface-2)">
            <div class="text-xs text-muted mb-1 font-bold">ملاحظات التصميم</div>
            <div class="text-sm">${Utils.esc(order.designNotes)}</div>
          </div>
        ` : ''}

        <!-- Footer -->
        <div class="order-card-footer">
          <!-- Payment History -->
          <div style="flex:1">
            ${payments.length > 0 ? `
              <div class="text-xs text-muted font-bold mb-1">سجل الدفعات (${payments.length})</div>
              <div class="payment-list">
                ${payments.map(p => `
                  <div class="payment-item">
                    <div class="payment-dot"></div>
                    <div class="payment-amount">${Utils.formatCurrency(p.amount)}</div>
                    ${p.note ? `<div class="payment-note">${Utils.esc(p.note)}</div>` : ''}
                    <div class="payment-date">${Utils.formatDateShort(p.date)}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<span class="text-xs text-muted">لا توجد دفعات مسجلة</span>'}
          </div>

          <!-- Pay Button -->
          ${order.balance > 0 ? `
            <button class="btn btn-primary pay-btn" data-order-id="${order.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              تحديث الدفع
            </button>
          ` : `
            <span class="badge badge-success" style="padding:0.5rem 1rem">✅ مسدد بالكامل</span>
          `}
        </div>
      </div>
    `;
  },

  _showPaymentModal(customer, order) {
    const remaining = order.balance;

    Utils.openModal(`
      <div class="modal-header">
        <h2 class="modal-title" id="modal-title">تحديث الدفع</h2>
        <button class="modal-close" aria-label="إغلاق">✕</button>
      </div>
      <div class="modal-body">
        <div class="info-box mb-2">
          <div class="info-box-icon">💰</div>
          <div>
            <div class="text-sm font-bold">${Utils.esc(customer.name)}</div>
            <div class="text-sm text-muted">${Utils.esc(order.fabricType || order.designNotes || '')}</div>
            <div class="text-sm mt-1">المتبقي: <strong class="text-danger">${Utils.formatCurrency(remaining)}</strong></div>
          </div>
        </div>
        <div class="form-group mt-2">
          <label class="form-label" for="pay-amount">المبلغ المدفوع <span class="required">*</span></label>
          <input type="text" inputmode="decimal" pattern="[0-9.]*" id="pay-amount" class="form-input" placeholder="${remaining}" value="${remaining}" />
          <span class="form-hint">الحد الأقصى: ${Utils.formatCurrency(remaining)}</span>
        </div>
        <div class="form-group">
          <label class="form-label" for="pay-note">ملاحظة (اختياري)</label>
          <input type="text" id="pay-note" class="form-input" placeholder="مثل: دفعة ثانية" />
        </div>
        <div id="pay-error" class="form-error" style="display:none;color:var(--danger);font-size:var(--text-sm);margin-top:0.5rem"></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="pay-cancel">إلغاء</button>
        <button class="btn btn-primary" id="pay-confirm">تسجيل الدفع</button>
      </div>
    `, {
      onOpen: (box) => {
        box.querySelector('#pay-cancel').addEventListener('click', () => Utils.closeModal());
        box.querySelector('#pay-confirm').addEventListener('click', async () => {
          const amountInput = box.querySelector('#pay-amount');
          const noteInput   = box.querySelector('#pay-note');
          const errEl       = box.querySelector('#pay-error');
          const confirmBtn  = box.querySelector('#pay-confirm');
          const amount      = Number(amountInput.value);

          if (!amount || amount <= 0) {
            errEl.textContent = 'يرجى إدخال مبلغ صحيح';
            errEl.style.display = 'block';
            return;
          }
          if (amount > remaining) {
            errEl.textContent = `المبلغ يتجاوز الرصيد المتبقي (${Utils.formatCurrency(remaining)})`;
            errEl.style.display = 'block';
            return;
          }

          confirmBtn.disabled = true;
          confirmBtn.textContent = 'جارٍ التسجيل...';

          try {
            const result = await Store.addPayment(customer.id, order.id, amount, noteInput.value);
            if (result) {
              Utils.closeModal();
              Utils.showToast(`تم تسجيل دفعة ${Utils.formatCurrency(amount)} بنجاح ✅`, 'success');
              CustomerDetail.render(customer.id);
            } else {
              throw new Error('فشل تسجيل الدفعة');
            }
          } catch (err) {
            console.error(err);
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'تسجيل الدفع';
            errEl.textContent = 'حدث خطأ، يرجى المحاولة مجدداً';
            errEl.style.display = 'block';
          }
        });
      }
    });

    // Focus amount input
    setTimeout(() => {
      const inp = document.getElementById('pay-amount');
      if (inp) { inp.focus(); inp.select(); }
    }, 100);
  },
};
