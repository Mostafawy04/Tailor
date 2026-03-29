/* ─────────────────────────────────────────
   customer-form.js — Add / Edit Customer
   ───────────────────────────────────────── */

const CustomerForm = {
  render(customerId) {
    const isEdit = !!customerId;
    const customer = isEdit ? Store.getCustomerById(customerId) : null;
    const m = (customer && customer.measurements) ? customer.measurements : {};
    const unit = customer ? customer.unit : 'cm';

    const pageTitle = isEdit ? `تعديل بيانات ${Utils.esc(customer.name)}` : 'إضافة عميل جديد';

    Utils.setContent('main-content', `
      <div class="page-content">

        <!-- Header -->
        <div class="mb-2">
          <a href="${isEdit ? `#customer/${customerId}` : '#customers'}" class="btn btn-ghost btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            ${isEdit ? 'العودة لملف العميل' : 'العودة للعملاء'}
          </a>
        </div>

        <div class="page-header">
          <div>
            <h1 class="page-title">${pageTitle}</h1>
            <p class="page-subtitle">${isEdit ? 'قم بتعديل البيانات ثم اضغط حفظ' : 'أدخل بيانات العميل وقياساته'}</p>
          </div>
        </div>

        <form id="customer-form" novalidate>

          <!-- ① Personal Info -->
          <div class="form-section">
            <div class="form-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <span class="form-section-title">البيانات الشخصية</span>
            </div>
            <div class="form-section-body">
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="c-name">اسم العميل <span class="required">*</span></label>
                  <input type="text" id="c-name" name="name" class="form-input" placeholder="مثال: محمد أحمد السيد" value="${Utils.esc(customer?.name || '')}" required autocomplete="name" />
                  <div class="form-error" id="err-name">يرجى إدخال اسم العميل</div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="c-phone">رقم الهاتف</label>
                  <input type="tel" id="c-phone" name="phone" class="form-input" placeholder="01012345678" value="${Utils.esc(customer?.phone || '')}" autocomplete="tel" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="c-unit">وحدة القياس</label>
                  <select id="c-unit" name="unit" class="form-select">
                    <option value="cm"  ${unit === 'cm'   ? 'selected' : ''}>سنتيمتر (cm)</option>
                    <option value="inch"${unit === 'inch' ? 'selected' : ''}>إنش (inch)</option>
                  </select>
                </div>
                <div class="form-group form-full">
                  <label class="form-label" for="c-notes">ملاحظات العميل</label>
                  <textarea id="c-notes" name="notes" class="form-textarea" placeholder="مثال: يفضل القصة الواسعة — وجيب خفي في الجانب">${Utils.esc(customer?.notes || '')}</textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- ② Measurements -->
          <div class="form-section">
            <div class="form-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M2 12h20M12 2v20"/></svg>
              <span class="form-section-title">المقاسات</span>
              <span class="badge badge-default" style="margin-right:auto">الحقول بالنجمة * مطلوبة</span>
            </div>
            <div class="form-section-body">
              <div class="measurement-grid" id="measurement-grid">
                ${Utils.measurementFields.map(f => `
                  <div class="measurement-item">
                    <div class="measurement-label">
                      ${f.label}${f.required ? ' <span style="color:var(--danger)">*</span>' : ''}
                    </div>
                    <div class="measurement-input">
                      <input
                        type="text"
                        inputmode="decimal"
                        pattern="[0-9.]*"
                        id="m-${f.key}"
                        name="m_${f.key}"
                        placeholder="0"
                        value="${m[f.key] !== undefined ? m[f.key] : ''}"
                        ${f.required ? 'data-required="true"' : ''}
                      />
                      <span class="measurement-unit" id="unit-label-${f.key}">${unit}</span>
                    </div>
                  </div>
                `).join('')}
              </div>

              <!-- Measurement Notes -->
              <div class="form-group mt-3">
                <label class="form-label" for="m-measurement_notes">ملاحظات القياسات</label>
                <textarea id="m-measurement_notes" name="m_measurement_notes" class="form-textarea" style="min-height:60px" placeholder="مثال: الكتف الأيسر أعلى بـ 1 سم">${Utils.esc(m.measurement_notes || '')}</textarea>
              </div>
            </div>
          </div>

          <!-- ③ Actions -->
          <div class="flex gap-2 flex-wrap" style="margin-bottom:3rem">
            <button type="submit" class="btn btn-primary btn-lg" id="submit-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              ${isEdit ? 'حفظ التعديلات' : 'إضافة العميل'}
            </button>
            <a href="${isEdit ? `#customer/${customerId}` : '#customers'}" class="btn btn-secondary btn-lg">إلغاء</a>
          </div>

        </form>
      </div>
    `);

    this._bindForm(isEdit, customerId);
    this._bindUnitChange();
  },

  _bindForm(isEdit, customerId) {
    const form = document.getElementById('customer-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validate name
      const name = document.getElementById('c-name').value.trim();
      const nameGroup = document.getElementById('c-name').closest('.form-group');
      if (!name) {
        nameGroup.classList.add('has-error');
        document.getElementById('c-name').focus();
        return;
      } else {
        nameGroup.classList.remove('has-error');
      }

      // Collect measurements
      const measurements = {};
      Utils.measurementFields.forEach(f => {
        const inp = document.getElementById(`m-${f.key}`);
        if (inp && inp.value !== '') measurements[f.key] = Number(inp.value);
      });
      const measurementNotes = document.getElementById('m-measurement_notes')?.value || '';
      if (measurementNotes) measurements.measurement_notes = measurementNotes;

      // Check required measurements
      const missing = Utils.validateMeasurements(measurements);
      if (missing.length > 0) {
        const ok = window.confirm(
          `تنبيه: القياسات التالية غير مكتملة:\n${missing.map(k => Utils.measurementLabel(k)).join(', ')}\n\nهل تريد المتابعة بدونها؟`
        );
        if (!ok) return;
      }

      const payload = {
        name,
        phone: document.getElementById('c-phone').value.trim(),
        notes: document.getElementById('c-notes').value.trim(),
        unit:  document.getElementById('c-unit').value,
        measurements,
      };

      const submitBtn = document.getElementById('submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'جارٍ الحفظ…';

      try {
        if (isEdit) {
          await Store.updateCustomer(customerId, payload);
          Utils.showToast('تم تحديث بيانات العميل ✅', 'success');
          window.location.hash = `customer/${customerId}`;
        } else {
          const newCustomer = await Store.createCustomer(payload);
          Utils.showToast('تم إضافة العميل بنجاح ✅', 'success');
          window.location.hash = `customer/${newCustomer.id}`;
        }
      } catch (err) {
        console.error(err);
        Utils.showToast('حدث خطأ، يرجى المحاولة', 'danger');
        submitBtn.disabled = false;
        submitBtn.textContent = isEdit ? 'حفظ التعديلات' : 'إضافة العميل';
      }
    });
  },

  _bindUnitChange() {
    const unitSelect = document.getElementById('c-unit');
    if (!unitSelect) return;
    unitSelect.addEventListener('change', () => {
      const unit = unitSelect.value;
      document.querySelectorAll('[id^="unit-label-"]').forEach(el => {
        el.textContent = unit;
      });
    });
  },
};
