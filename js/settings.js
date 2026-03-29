/* ─────────────────────────────────────────
   settings.js — Application Settings & Backup
   ───────────────────────────────────────── */

const Settings = {
  render() {
    Utils.setContent('main-content', `
      <div class="page-content">
        <div class="page-header">
          <div>
            <h1 class="page-title">إعدادات النظام</h1>
            <p class="page-subtitle">النسخ الاحتياطي وتفضيلات التطبيق</p>
          </div>
        </div>

        <div class="form-section">
          <div class="form-section-header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span class="form-section-title">حفظ نسخة احتياطية (Google Drive)</span>
          </div>
          <div class="form-section-body">
            <p style="color:var(--text-secondary); margin-bottom: 1rem; line-height: 1.6;">
              يقوم هذا الخيار بتحميل ملف (JSON) يحتوي على جميع بيانات عملائك، مقاساتهم، سجل الطلبات، والدفعات.
              يمكنك الاحتفاظ بهذا الملف في <strong>Google Drive</strong> أو أي سحابة أخرى لضمان عدم ضياع بياناتك مستقبلاً.
            </p>
            
            <button id="btn-export-backup" class="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              تحميل النسخة الاحتياطية (تصدير كـ JSON)
            </button>
          </div>
        </div>
        
        <div class="form-section" style="opacity: 0.6; pointer-events: none;">
          <div class="form-section-header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <span class="form-section-title">استعادة نسخة احتياطية (قريباً)</span>
          </div>
          <div class="form-section-body">
            <p style="color:var(--text-secondary); margin-bottom: 1rem; line-height: 1.6;">
              تتيح لك هذه الميزة رفع ملف JSON لاستعادة بياناتك في حالة تغيير الجهاز أو فقدان البيانات.
              (هذه الميزة قيد التطوير للنسخة السحابية لضمان سلامة البيانات).
            </p>
            <button class="btn btn-secondary" disabled>استعادة من ملف...</button>
          </div>
        </div>

      </div>
    `);

    // Bind Button
    document.getElementById('btn-export-backup').addEventListener('click', () => {
      const success = Store.exportData();
      if (success) {
        Utils.showToast('تم تحميل النسخة الاحتياطية بنجاح ✅', 'success');
      } else {
        Utils.showToast('فشل تحميل النسخة الاحتياطية', 'danger');
      }
    });

  }
};
