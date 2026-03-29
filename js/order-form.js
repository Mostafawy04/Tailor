/* ─────────────────────────────────────────
   order-form.js — Add / Edit Order
   ───────────────────────────────────────── */

const OrderForm = {

  render(customerId) {
    const customer = Store.getCustomerById(customerId);
    if (!customer) {
      window.location.hash = 'customers';
      return;
    }

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Back -->
        <div class="mb-2">
          <a href="#customer/${customerId}" class="btn btn-ghost btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            العودة لملف ${Utils.esc(customer.name)}
          </a>
        </div>

        <div class="page-header">
          <div>
            <h1 class="page-title">طلب جديد</h1>
            <p class="page-subtitle">إضافة طلب جديد للعميل: <strong>${Utils.esc(customer.name)}</strong></p>
          </div>
        </div>

        <form id="order-form" novalidate>

          <!-- ① Fabric & Design -->
          <div class="form-section">
            <div class="form-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z"/><path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/><path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z"/><path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z"/><path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z"/><path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/><path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z"/><path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z"/></svg>
              <span class="form-section-title">بيانات القماش والتصميم</span>
            </div>
            <div class="form-section-body">
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="o-fabricType">نوع القماش <span class="required">*</span></label>
                  <input type="text" id="o-fabricType" class="form-input" placeholder="مثال: قماش صوف إنجليزي — كحلي" required />
                  <div class="form-error" id="err-fabricType">يرجى إدخال نوع القماش</div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-status">حالة الطلب</label>
                  <select id="o-status" class="form-select">
                    ${Utils.statusOptions().map(s =>
                      `<option value="${s.value}" ${s.value === 'pending_fabric' ? 'selected' : ''}>${s.label}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-deliveryDate">تاريخ التسليم</label>
                  <input type="date" id="o-deliveryDate" class="form-input" />
                </div>
                <div class="form-group form-full">
                  <label class="form-label" for="o-designNotes">ملاحظات التصميم</label>
                  <textarea id="o-designNotes" class="form-textarea" placeholder="مثال: بدلة رسمية ثلاثية القطع — مع سترة داخلية — أزرار ذهبية"></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- ② Financial -->
          <div class="form-section">
            <div class="form-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              <span class="form-section-title">التفاصيل المالية</span>
            </div>
            <div class="form-section-body">
              <div class="form-grid form-grid-3">
                <div class="form-group">
                  <label class="form-label" for="o-fabricCost">تكلفة القماش (جنيه) <span class="required">*</span></label>
                  <input type="text" inputmode="decimal" pattern="[0-9.]*" id="o-fabricCost" class="form-input" placeholder="0" required />
                  <div class="form-error" id="err-fabricCost">يرجى إدخال تكلفة القماش</div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-tailoringFee">أجرة الخياطة (جنيه) <span class="required">*</span></label>
                  <input type="text" inputmode="decimal" pattern="[0-9.]*" id="o-tailoringFee" class="form-input" placeholder="0" required />
                  <div class="form-error" id="err-tailoringFee">يرجى إدخال أجرة الخياطة</div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-paidAmount">المبلغ المدفوع مقدماً (جنيه)</label>
                  <input type="text" inputmode="decimal" pattern="[0-9.]*" id="o-paidAmount" class="form-input" placeholder="0" value="0" />
                </div>
              </div>

              <!-- Live Calculator -->
              <div class="card-sm mt-2" style="border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface-2)">
                <div class="flex gap-3 flex-wrap items-center" style="justify-content:space-around;padding:0.5rem 0">
                  <div style="text-align:center">
                    <div class="text-xs text-muted mb-1">القماش + الخياطة</div>
                    <div class="text-lg font-bold text-primary" id="calc-total">—</div>
                  </div>
                  <div class="text-muted" style="font-size:1.5rem">−</div>
                  <div style="text-align:center">
                    <div class="text-xs text-muted mb-1">المدفوع</div>
                    <div class="text-lg font-bold text-success" id="calc-paid">—</div>
                  </div>
                  <div class="text-muted" style="font-size:1.5rem">=</div>
                  <div style="text-align:center">
                    <div class="text-xs text-muted mb-1">المتبقي</div>
                    <div class="text-lg font-bold" id="calc-balance">—</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-2 flex-wrap" style="margin-bottom:3rem">
            <button type="submit" class="btn btn-primary btn-lg" id="order-submit-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              حفظ الطلب
            </button>
            <a href="#customer/${customerId}" class="btn btn-secondary btn-lg">إلغاء</a>
          </div>

        </form>
      </div>
    `);

    this._bindCalculator();
    this._bindForm(customerId, null);

    // Set default delivery date to 2 weeks from now
    const dd = document.getElementById('o-deliveryDate');
    if (dd) {
      const d = new Date();
      d.setDate(d.getDate() + 14);
      dd.value = d.toISOString().slice(0, 10);
    }
  },

  renderEdit(customerId, orderId) {
    const customer = Store.getCustomerById(customerId);
    if (!customer) { window.location.hash = 'customers'; return; }
    const order = (customer.orders || []).find(o => o.id === orderId);
    if (!order) { window.location.hash = `customer/${customerId}`; return; }

    Utils.setContent('main-content', `
      <div class="page-content">
        <div class="mb-2">
          <a href="#customer/${customerId}" class="btn btn-ghost btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            العودة لملف ${Utils.esc(customer.name)}
          </a>
        </div>
        <div class="page-header">
          <div>
            <h1 class="page-title">تعديل الطلب</h1>
            <p class="page-subtitle">العميل: <strong>${Utils.esc(customer.name)}</strong></p>
          </div>
        </div>
        <form id="order-form" novalidate>
          <div class="form-section">
            <div class="form-section-header">
              <span class="form-section-title">بيانات القماش والتصميم</span>
            </div>
            <div class="form-section-body">
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="o-fabricType">نوع القماش <span class="required">*</span></label>
                  <input type="text" id="o-fabricType" class="form-input" value="${Utils.esc(order.fabricType || '')}" required />
                  <div class="form-error" id="err-fabricType">يرجى إدخال نوع القماش</div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-status">حالة الطلب</label>
                  <select id="o-status" class="form-select">
                    ${Utils.statusOptions().map(s =>
                      `<option value="${s.value}" ${s.value === order.status ? 'selected' : ''}>${s.label}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-deliveryDate">تاريخ التسليم</label>
                  <input type="date" id="o-deliveryDate" class="form-input" value="${Utils.formatDateInput(order.deliveryDate)}" />
                </div>
                <div class="form-group form-full">
                  <label class="form-label" for="o-designNotes">ملاحظات التصميم</label>
                  <textarea id="o-designNotes" class="form-textarea">${Utils.esc(order.designNotes || '')}</textarea>
                </div>
              </div>
            </div>
          </div>
          <div class="form-section">
            <div class="form-section-header">
              <span class="form-section-title">التفاصيل المالية</span>
            </div>
            <div class="form-section-body">
              <div class="form-grid form-grid-3">
                <div class="form-group">
                  <label class="form-label" for="o-fabricCost">تكلفة القماش</label>
                  <input type="text" inputmode="decimal" id="o-fabricCost" class="form-input" value="${order.fabricCost || 0}" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="o-tailoringFee">أجرة الخياطة</label>
                  <input type="text" inputmode="decimal" id="o-tailoringFee" class="form-input" value="${order.tailoringFee || 0}" />
                </div>
                <div class="form-group">
                  <label class="form-label">المبلغ المدفوع</label>
                  <input type="text" class="form-input" value="${Utils.formatCurrency(order.paidAmount)}" disabled style="opacity:0.6" title="لتحديث الدفع، استخدم زر 'تحديث الدفع' في ملف العميل" />
                  <span class="form-hint">⚠️ لتعديل الدفع استخدم زر "تحديث الدفع"</span>
                </div>
              </div>
              <div class="card-sm mt-2" style="border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface-2)">
                <div class="flex gap-3 flex-wrap items-center" style="justify-content:space-around;padding:0.5rem 0">
                  <div style="text-align:center"><div class="text-xs text-muted mb-1">الإجمالي الجديد</div><div class="text-lg font-bold text-primary" id="calc-total">—</div></div>
                  <div class="text-muted" style="font-size:1.5rem">−</div>
                  <div style="text-align:center"><div class="text-xs text-muted mb-1">المدفوع</div><div class="text-lg font-bold text-success" id="calc-paid">${Utils.formatCurrency(order.paidAmount)}</div></div>
                  <div class="text-muted" style="font-size:1.5rem">=</div>
                  <div style="text-align:center"><div class="text-xs text-muted mb-1">المتبقي</div><div class="text-lg font-bold" id="calc-balance">—</div></div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex gap-2 flex-wrap" style="margin-bottom:3rem">
            <button type="submit" class="btn btn-primary btn-lg" id="order-submit-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              حفظ التعديلات
            </button>
            <a href="#customer/${customerId}" class="btn btn-secondary btn-lg">إلغاء</a>
          </div>
        </form>
      </div>
    `);

    this._bindCalculator(order.paidAmount);
    this._bindForm(customerId, orderId);
  },

  _bindCalculator(fixedPaid) {
    const fabricInput  = document.getElementById('o-fabricCost');
    const feeInput     = document.getElementById('o-tailoringFee');
    const paidInput    = document.getElementById('o-paidAmount');
    const totalEl      = document.getElementById('calc-total');
    const paidEl       = document.getElementById('calc-paid');
    const balanceEl    = document.getElementById('calc-balance');

    const update = () => {
      const fabric  = Number(fabricInput?.value)  || 0;
      const fee     = Number(feeInput?.value)     || 0;
      const paid    = fixedPaid !== undefined ? fixedPaid : (Number(paidInput?.value) || 0);
      const total   = fabric + fee;
      const balance = total - paid;

      if (totalEl)   totalEl.textContent   = total   > 0 ? Utils.formatCurrency(total)   : '—';
      if (paidEl)    paidEl.textContent    = paid    > 0 ? Utils.formatCurrency(paid)    : '—';
      if (balanceEl) {
        balanceEl.textContent = total > 0 ? Utils.formatCurrency(Math.max(0, balance)) : '—';
        balanceEl.className   = `text-lg font-bold ${balance > 0 ? 'text-danger' : balance === 0 && total > 0 ? 'text-success' : ''}`;
      }
    };

    fabricInput?.addEventListener('input', update);
    feeInput?.addEventListener('input', update);
    paidInput?.addEventListener('input', update);
    update();
  },

  _bindForm(customerId, orderId) {
    const form = document.getElementById('order-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fabricType = document.getElementById('o-fabricType').value.trim();
      const fabricCost = Number(document.getElementById('o-fabricCost').value) || 0;
      const tailoring  = Number(document.getElementById('o-tailoringFee').value) || 0;
      const fabricTypeGroup = document.getElementById('o-fabricType').closest('.form-group');

      // Validation
      if (!fabricType) {
        fabricTypeGroup.classList.add('has-error');
        document.getElementById('o-fabricType').focus();
        return;
      }
      fabricTypeGroup.classList.remove('has-error');

      if (fabricCost <= 0 && tailoring <= 0) {
        Utils.showToast('يرجى إدخال تكلفة القماش أو أجرة الخياطة', 'warning');
        return;
      }

      const paidInput = document.getElementById('o-paidAmount');
      const paid = paidInput ? (Number(paidInput.value) || 0) : undefined;

      const payload = {
        fabricType,
        fabricCost,
        tailoringFee: tailoring,
        status:        document.getElementById('o-status').value,
        deliveryDate:  document.getElementById('o-deliveryDate').value,
        designNotes:   document.getElementById('o-designNotes').value.trim(),
        ...(paid !== undefined ? { paidAmount: paid } : {}),
      };

      const btn = document.getElementById('order-submit-btn');
      btn.disabled = true;
      btn.textContent = 'جارٍ الحفظ…';

      try {
        if (orderId) {
          await Store.updateOrder(customerId, orderId, payload);
          Utils.showToast('تم تحديث الطلب ✅', 'success');
        } else {
          await Store.createOrder(customerId, payload);
          Utils.showToast('تم إضافة الطلب ✅', 'success');
        }
        window.location.hash = `customer/${customerId}`;
      } catch (err) {
        console.error(err);
        Utils.showToast('حدث خطأ، يرجى المحاولة', 'danger');
        btn.disabled = false;
        btn.textContent = 'حفظ الطلب';
      }
    });
  },
};
