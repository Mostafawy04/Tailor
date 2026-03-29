/* ─────────────────────────────────────────────────────────
   store.js — Data Layer (Supabase + In-Memory Cache)
   ─────────────────────────────────────────────────────────
   Strategy:
   - On init(): fetch ALL data from Supabase into _cache
   - Read ops (getAllCustomers, getById): synchronous from cache
   - Write ops (create, update, delete): async to Supabase, then update cache
   - Fallback: if Supabase not configured → use localStorage
   ───────────────────────────────────────────────────────── */

const STORAGE_KEY = 'tailor_smart_v1'; // kept for fallback + migration

// Helper for local offline IDs
function _uuid() { 
  return typeof crypto !== 'undefined' && crypto.randomUUID 
    ? crypto.randomUUID() 
    : Math.random().toString(36).substring(2, 15); 
}

const Store = {
  _cache: { customers: [] },
  _mode: 'supabase', // 'supabase' | 'local'

  // ───────────────────────────────────────────────────────
  // INIT — call once on app startup
  // ───────────────────────────────────────────────────────
  async init() {
    const db = window._getSupabase?.();
    if (!db) {
      // Supabase not configured → fall back to localStorage
      this._mode = 'local';
      console.info('[Store] Mode: localStorage');
      this._loadFromLocal();
      return;
    }

    this._mode = 'supabase';
    console.info('[Store] Mode: Supabase');

    try {
      const { data, error } = await db
        .from('customers')
        .select(`
          *,
          measurements(*),
          orders(
            *,
            payments(*)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      this._cache.customers = (data || []).map(c => this._normalize(c));
    } catch (err) {
      console.error('[Store] Supabase init failed, falling back to localStorage:', err);
      this._mode = 'local';
      this._loadFromLocal();
    }
  },

  // ───────────────────────────────────────────────────────
  // DATA NORMALIZER — Supabase row → app format
  // ───────────────────────────────────────────────────────
  _normalize(customer) {
    // Measurements: Supabase returns an array (UNIQUE = always 0 or 1 items)
    const mRow = customer.measurements?.[0] || {};
    const measurements = {};
    const skipFields = new Set(['id', 'customer_id', 'updated_at']);
    for (const [k, v] of Object.entries(mRow)) {
      if (!skipFields.has(k) && v !== null && v !== undefined) {
        measurements[k] = v;
      }
    }

    // Orders: snake_case → camelCase
    const orders = (customer.orders || [])
      .map(o => ({
        id:           o.id,
        fabricType:   o.fabric_type   || '',
        fabricCost:   o.fabric_cost   || 0,
        tailoringFee: o.tailoring_fee || 0,
        totalCost:    o.total_cost    || 0,
        paidAmount:   o.paid_amount   || 0,
        balance:      o.balance       || 0,
        status:       o.status        || 'pending_fabric',
        deliveryDate: o.delivery_date || '',
        designNotes:  o.design_notes  || '',
        createdAt:    o.created_at,
        payments: (o.payments || [])
          .map(p => ({ id: p.id, amount: p.amount, note: p.note || '', date: p.created_at }))
          .sort((a, b) => new Date(a.date) - new Date(b.date)),
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      id:          customer.id,
      name:        customer.name        || '',
      phone:       customer.phone       || '',
      notes:       customer.notes       || '',
      unit:        customer.unit        || 'cm',
      measurements,
      orders,
      createdAt:   customer.created_at,
    };
  },

  // ───────────────────────────────────────────────────────
  // LOCAL FALLBACK
  // ───────────────────────────────────────────────────────
  _loadFromLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { this._initSampleData(); return; }
      this._cache.customers = JSON.parse(raw).customers || [];
    } catch (e) {
      this._initSampleData();
    }
  },

  _saveLocal() {
    if (this._mode !== 'local') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ customers: this._cache.customers, version: 1 }));
  },

  // ───────────────────────────────────────────────────────
  // SYNC READ (from cache — both modes)
  // ───────────────────────────────────────────────────────
  getAllCustomers() { return this._cache.customers; },
  getCustomerById(id) { return this._cache.customers.find(c => c.id === id) || null; },

  // ───────────────────────────────────────────────────────
  // CUSTOMER CRUD
  // ───────────────────────────────────────────────────────
  async createCustomer(payload) {
    if (this._mode === 'local') return this._localCreateCustomer(payload);

    const db = window._getSupabase();

    // Insert customer row
    const { data: rows, error: cErr } = await db
      .from('customers')
      .insert({ name: payload.name, phone: payload.phone, notes: payload.notes, unit: payload.unit })
      .select();
    if (cErr) throw cErr;
    const row = rows[0];

    // Insert measurements if any
    const m = payload.measurements || {};
    if (Object.keys(m).length > 0) {
      const { error: mErr } = await db
        .from('measurements')
        .insert({ customer_id: row.id, ...m });
      if (mErr) throw mErr;
    }

    const customer = {
      id: row.id, name: payload.name, phone: payload.phone || '',
      notes: payload.notes || '', unit: payload.unit || 'cm',
      measurements: m, orders: [], createdAt: row.created_at,
    };
    this._cache.customers.unshift(customer);
    return customer;
  },

  async updateCustomer(id, payload) {
    if (this._mode === 'local') return this._localUpdateCustomer(id, payload);

    const db = window._getSupabase();

    // Update customer main row
    const { error: cErr } = await db
      .from('customers')
      .update({ name: payload.name, phone: payload.phone, notes: payload.notes, unit: payload.unit })
      .eq('id', id);
    if (cErr) throw cErr;

    // Upsert measurements (ON CONFLICT customer_id → update)
    if (payload.measurements) {
      const { error: mErr } = await db
        .from('measurements')
        .upsert({ customer_id: id, ...payload.measurements }, { onConflict: 'customer_id' });
      if (mErr) throw mErr;
    }

    // Update cache
    const idx = this._cache.customers.findIndex(c => c.id === id);
    if (idx !== -1) {
      this._cache.customers[idx] = {
        ...this._cache.customers[idx],
        name: payload.name, phone: payload.phone || '',
        notes: payload.notes || '', unit: payload.unit || 'cm',
        measurements: payload.measurements || this._cache.customers[idx].measurements,
      };
      return this._cache.customers[idx];
    }
  },

  async deleteCustomer(id) {
    if (this._mode === 'local') {
      this._cache.customers = this._cache.customers.filter(c => c.id !== id);
      this._saveLocal(); return;
    }
    const { error } = await window._getSupabase().from('customers').delete().eq('id', id);
    if (error) throw error;
    this._cache.customers = this._cache.customers.filter(c => c.id !== id);
  },

  // ───────────────────────────────────────────────────────
  // ORDER CRUD
  // ───────────────────────────────────────────────────────
  async createOrder(customerId, payload) {
    if (this._mode === 'local') return this._localCreateOrder(customerId, payload);

    const db = window._getSupabase();
    const fabricCost   = Number(payload.fabricCost)   || 0;
    const tailoringFee = Number(payload.tailoringFee) || 0;
    const paidAmount   = Number(payload.paidAmount)   || 0;

    // Insert order (do NOT include total_cost/balance — they are GENERATED columns)
    const { data: rows, error: oErr } = await db
      .from('orders')
      .insert({
        customer_id:   customerId,
        fabric_type:   payload.fabricType   || '',
        fabric_cost:   fabricCost,
        tailoring_fee: tailoringFee,
        paid_amount:   paidAmount,
        status:        payload.status        || 'pending_fabric',
        delivery_date: payload.deliveryDate  || null,
        design_notes:  payload.designNotes   || '',
      })
      .select();
    if (oErr) throw oErr;
    const row = rows[0];

    // Insert initial payment record
    let payments = [];
    if (paidAmount > 0) {
      const { data: pRows, error: pErr } = await db
        .from('payments')
        .insert({ order_id: row.id, amount: paidAmount, note: 'دفعة أولى' })
        .select();
      if (pErr) throw pErr;
      payments = [{ id: pRows[0].id, amount: paidAmount, date: pRows[0].created_at, note: 'دفعة أولى' }];
    }

    const order = {
      id: row.id, fabricType: row.fabric_type, fabricCost: row.fabric_cost,
      tailoringFee: row.tailoring_fee, totalCost: row.total_cost,
      paidAmount: row.paid_amount, balance: row.balance,
      status: row.status, deliveryDate: row.delivery_date || '',
      designNotes: row.design_notes || '', createdAt: row.created_at, payments,
    };

    const customer = this._cache.customers.find(c => c.id === customerId);
    if (customer) { customer.orders = customer.orders || []; customer.orders.unshift(order); }
    return order;
  },

  async updateOrder(customerId, orderId, payload) {
    if (this._mode === 'local') return this._localUpdateOrder(customerId, orderId, payload);

    const db = window._getSupabase();
    const updates = {};
    if (payload.fabricType   !== undefined) updates.fabric_type   = payload.fabricType;
    if (payload.fabricCost   !== undefined) updates.fabric_cost   = Number(payload.fabricCost);
    if (payload.tailoringFee !== undefined) updates.tailoring_fee = Number(payload.tailoringFee);
    if (payload.status       !== undefined) updates.status        = payload.status;
    if (payload.deliveryDate !== undefined) updates.delivery_date = payload.deliveryDate || null;
    if (payload.designNotes  !== undefined) updates.design_notes  = payload.designNotes;

    const { error } = await db.from('orders').update(updates).eq('id', orderId);
    if (error) throw error;

    // Update cache
    const customer = this._cache.customers.find(c => c.id === customerId);
    if (customer) {
      const oIdx = customer.orders.findIndex(o => o.id === orderId);
      if (oIdx !== -1) {
        const old = customer.orders[oIdx];
        const fc = payload.fabricCost   !== undefined ? Number(payload.fabricCost)   : old.fabricCost;
        const tf = payload.tailoringFee !== undefined ? Number(payload.tailoringFee) : old.tailoringFee;
        customer.orders[oIdx] = {
          ...old,
          fabricType:   payload.fabricType   !== undefined ? payload.fabricType   : old.fabricType,
          fabricCost:   fc, tailoringFee: tf,
          totalCost:    fc + tf,
          balance:      fc + tf - old.paidAmount,
          status:       payload.status       !== undefined ? payload.status       : old.status,
          deliveryDate: payload.deliveryDate !== undefined ? payload.deliveryDate : old.deliveryDate,
          designNotes:  payload.designNotes  !== undefined ? payload.designNotes  : old.designNotes,
        };
        return customer.orders[oIdx];
      }
    }
  },

  async deleteOrder(customerId, orderId) {
    if (this._mode === 'local') {
      const c = this._cache.customers.find(c => c.id === customerId);
      if (c) { c.orders = c.orders.filter(o => o.id !== orderId); this._saveLocal(); }
      return;
    }
    const { error } = await window._getSupabase().from('orders').delete().eq('id', orderId);
    if (error) throw error;
    const customer = this._cache.customers.find(c => c.id === customerId);
    if (customer) customer.orders = customer.orders.filter(o => o.id !== orderId);
  },

  // ───────────────────────────────────────────────────────
  // BACKUP (Settings Feature)
  // ───────────────────────────────────────────────────────
  exportData() {
    try {
      const dataStr = JSON.stringify(this._cache, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tailor-backup-${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch (err) {
      console.error('[Store] Export failed:', err);
      return false;
    }
  },

  // ───────────────────────────────────────────────────────
  // PAYMENT — immutable, explicit action only
  // ───────────────────────────────────────────────────────
  async addPayment(customerId, orderId, amount, note) {
    const payAmount = Number(amount) || 0;
    if (payAmount <= 0) return null;

    const customer = this._cache.customers.find(c => c.id === customerId);
    const order    = customer?.orders.find(o => o.id === orderId);
    if (!order || payAmount > order.balance) return null;

    if (this._mode === 'local') return this._localAddPayment(customerId, orderId, payAmount, note);

    const db = window._getSupabase();

    // Insert payment record
    const { data: pRows, error: pErr } = await db
      .from('payments')
      .insert({ order_id: orderId, amount: payAmount, note: note || '' })
      .select();
    if (pErr) throw pErr;

    // Update order's paid_amount (balance auto-recalculates in DB via GENERATED column)
    const newPaid = order.paidAmount + payAmount;
    const { error: oErr } = await db
      .from('orders')
      .update({ paid_amount: newPaid })
      .eq('id', orderId);
    if (oErr) throw oErr;

    // Update cache
    order.paidAmount = newPaid;
    order.balance    = order.totalCost - newPaid;
    order.payments   = order.payments || [];
    order.payments.push({ id: pRows[0].id, amount: payAmount, date: pRows[0].created_at, note: note || '' });

    return order;
  },

  // ───────────────────────────────────────────────────────
  // LOCAL FALLBACK IMPLEMENTATIONS
  // ───────────────────────────────────────────────────────
  _localCreateCustomer(payload) {
    const customer = {
      id: _uuid(), name: payload.name, phone: payload.phone || '',
      notes: payload.notes || '', unit: payload.unit || 'cm',
      measurements: payload.measurements || {}, orders: [],
      createdAt: new Date().toISOString(),
    };
    this._cache.customers.unshift(customer);
    this._saveLocal();
    return customer;
  },

  _localUpdateCustomer(id, payload) {
    const idx = this._cache.customers.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const { orders, id: _id, createdAt, ...updates } = payload;
    this._cache.customers[idx] = { ...this._cache.customers[idx], ...updates };
    this._saveLocal();
    return this._cache.customers[idx];
  },

  _localCreateOrder(customerId, payload) {
    const fc = Number(payload.fabricCost) || 0;
    const tf = Number(payload.tailoringFee) || 0;
    const pa = Number(payload.paidAmount) || 0;
    const order = {
      id: _uuid(), fabricType: payload.fabricType || '', fabricCost: fc,
      tailoringFee: tf, totalCost: fc + tf, paidAmount: pa, balance: fc + tf - pa,
      status: payload.status || 'pending_fabric',
      deliveryDate: payload.deliveryDate || '', designNotes: payload.designNotes || '',
      payments: pa > 0 ? [{ id: _uuid(), amount: pa, date: new Date().toISOString(), note: 'دفعة أولى' }] : [],
      createdAt: new Date().toISOString(),
    };
    const customer = this._cache.customers.find(c => c.id === customerId);
    if (customer) { customer.orders = customer.orders || []; customer.orders.unshift(order); }
    this._saveLocal();
    return order;
  },

  _localUpdateOrder(customerId, orderId, payload) {
    const customer = this._cache.customers.find(c => c.id === customerId);
    if (!customer) return null;
    const oIdx = customer.orders.findIndex(o => o.id === orderId);
    if (oIdx === -1) return null;
    const old = customer.orders[oIdx];
    const fc = payload.fabricCost !== undefined ? Number(payload.fabricCost) : old.fabricCost;
    const tf = payload.tailoringFee !== undefined ? Number(payload.tailoringFee) : old.tailoringFee;
    customer.orders[oIdx] = { ...old, ...payload, fabricCost: fc, tailoringFee: tf, totalCost: fc + tf, balance: fc + tf - old.paidAmount };
    this._saveLocal();
    return customer.orders[oIdx];
  },

  _localAddPayment(customerId, orderId, amount, note) {
    const customer = this._cache.customers.find(c => c.id === customerId);
    const order = customer?.orders.find(o => o.id === orderId);
    if (!order) return null;
    const p = { id: _uuid(), amount, note: note || '', date: new Date().toISOString() };
    order.payments = order.payments || [];
    order.payments.push(p);
    order.paidAmount += amount;
    order.balance = order.totalCost - order.paidAmount;
    this._saveLocal();
    return order;
  },

  // ───────────────────────────────────────────────────────
  // SAMPLE DATA (first-time localStorage fallback)
  // ───────────────────────────────────────────────────────
  _initSampleData() {
    const mk = () => _uuid();
    this._cache.customers = [
      {
        id: mk(), name: 'محمد أحمد السيد', phone: '01012345678',
        notes: 'يفضل القصة الواسعة — وجيب خفي في الجانب', unit: 'cm',
        measurements: { height: 178, weight: 82, chest: 104, waist: 90, hip: 100, shoulder: 46, arm_length: 62, arm_girth: 34, wrist: 18, garment_length: 130, measurement_notes: 'تقاس الأكمام من الكتف' },
        orders: [{ id: mk(), fabricType: 'كتان أبيض فاخر', fabricCost: 350, tailoringFee: 300, totalCost: 650, paidAmount: 300, balance: 350, status: 'sewing', deliveryDate: '2026-04-10', designNotes: 'جلباب صيفي', payments: [{ id: mk(), amount: 300, date: new Date().toISOString(), note: 'مقدم' }], createdAt: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
      },
    ];
    this._saveLocal();
  },
};
