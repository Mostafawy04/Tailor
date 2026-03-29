/* ─────────────────────────────────────────
   utils.js — Shared Helpers & Formatters
   ───────────────────────────────────────── */

const Utils = {

  // ─── Currency ───
  formatCurrency(amount) {
    const n = Number(amount) || 0;
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
  },

  formatNumber(n) {
    return new Intl.NumberFormat('ar-EG').format(Number(n) || 0);
  },

  // ─── Dates ───
  formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        year: 'numeric', month: 'long', day: 'numeric',
      }).format(new Date(iso));
    } catch { return iso; }
  },

  formatDateShort(iso) {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric',
      }).format(new Date(iso));
    } catch { return iso; }
  },

  formatDateInput(iso) {
    // returns YYYY-MM-DD for <input type="date">
    if (!iso) return '';
    return iso.slice(0, 10);
  },

  isOverdue(isoDate) {
    if (!isoDate) return false;
    return new Date(isoDate) < new Date();
  },

  // ─── Status ───
  statusConfig: {
    pending_fabric: { label: 'انتظار القماش', class: 'badge-warning',  icon: '🧵' },
    sewing:         { label: 'في الخياطة',     class: 'badge-info',     icon: '✂️' },
    fitting:        { label: 'جاهز للقياس',    class: 'badge-accent',   icon: '📐' },
    completed:      { label: 'مكتمل',          class: 'badge-success',  icon: '✅' },
  },

  statusLabel(status) {
    return this.statusConfig[status] || { label: status, class: 'badge-default', icon: '❓' };
  },

  statusOptions() {
    return Object.entries(this.statusConfig).map(([value, cfg]) => ({
      value, label: cfg.label,
    }));
  },

  // ─── Measurements ───
  measurementFields: [
    { key: 'height',           label: 'الطول',             required: false },
    { key: 'weight',           label: 'الوزن',             required: false },
    { key: 'chest',            label: 'محيط الصدر',        required: true  },
    { key: 'waist',            label: 'محيط الخصر',        required: true  },
    { key: 'hip',              label: 'محيط الورك',        required: true  },
    { key: 'shoulder',         label: 'طول الكتف',         required: true  },
    { key: 'arm_length',       label: 'طول الذراع',        required: true  },
    { key: 'arm_girth',        label: 'محيط الذراع',       required: false },
    { key: 'wrist',            label: 'محيط الرسغ',        required: false },
    { key: 'front_torso',      label: 'طول الجذع الأمامي', required: false },
    { key: 'back_torso',       label: 'طول الجذع الخلفي',  required: false },
    { key: 'garment_length',   label: 'طول الثوب',         required: true  },
    { key: 'trouser_length',   label: 'طول البنطلون',      required: false },
    { key: 'thigh',            label: 'محيط الفخذ',        required: false },
    { key: 'knee',             label: 'محيط الركبة',       required: false },
    { key: 'calf',             label: 'محيط الساق',        required: false },
    { key: 'ankle',            label: 'محيط الكاحل',       required: false },
  ],

  measurementLabel(key) {
    const f = this.measurementFields.find(f => f.key === key);
    return f ? f.label : key;
  },

  validateMeasurements(measurements) {
    const requiredFields = this.measurementFields.filter(f => f.required).map(f => f.key);
    return requiredFields.filter(k => !measurements[k] || Number(measurements[k]) === 0);
  },

  // ─── Customer Initials ───
  initials(name) {
    if (!name) return '؟';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0] || '؟';
    return (parts[0][0] || '') + (parts[parts.length - 1][0] || '');
  },

  // ─── Toast ───
  showToast(message, type = 'success', duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast toast-${type}`;
    toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
  },

  // ─── Modal ───
  openModal(html, options = {}) {
    const container = document.getElementById('modal-container');
    const box = document.getElementById('modal-box');
    if (!container || !box) return;
    box.className = `modal-box ${options.className || ''}`;
    box.innerHTML = html;
    container.classList.remove('hidden');

    // Bind close
    const close = box.querySelector('.modal-close');
    if (close) close.addEventListener('click', () => this.closeModal());

    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => this.closeModal());

    if (options.onOpen) options.onOpen(box);
  },

  closeModal() {
    const container = document.getElementById('modal-container');
    if (container) container.classList.add('hidden');
  },

  // ─── Confirm Dialog ───
  confirm(message, onConfirm, options = {}) {
    const html = `
      <div class="modal-header">
        <h2 class="modal-title" id="modal-title">${options.title || 'تأكيد'}</h2>
        <button class="modal-close" aria-label="إغلاق">✕</button>
      </div>
      <div class="modal-body confirm-modal">
        <div class="confirm-icon">${options.icon || '⚠️'}</div>
        <div class="confirm-message">${message}</div>
        ${options.sub ? `<div class="confirm-sub">${options.sub}</div>` : ''}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="confirm-cancel">إلغاء</button>
        <button class="btn btn-danger" id="confirm-ok">${options.confirmLabel || 'تأكيد'}</button>
      </div>
    `;
    this.openModal(html, {
      onOpen: (box) => {
        box.querySelector('#confirm-cancel').addEventListener('click', () => this.closeModal());
        box.querySelector('#confirm-ok').addEventListener('click', () => {
          this.closeModal();
          onConfirm();
        });
      }
    });
  },

  // ─── DOM helpers ───
  $  : (sel, ctx) => (ctx || document).querySelector(sel),
  $$ : (sel, ctx) => [...(ctx || document).querySelectorAll(sel)],

  setContent(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  },

  // ─── Escape HTML ───
  esc(str) {
    return String(str || '')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  },
};
