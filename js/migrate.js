/* ─────────────────────────────────────────
   migrate.js — localStorage → Supabase
   One-time migration utility.
   Call window.migrateToSupabase() from the
   browser console after setting Supabase credentials.
   ───────────────────────────────────────── */

const Migrator = {

  async run() {
    const db = window._getSupabase?.();
    if (!db) {
      alert('❌ Supabase غير مُعَد. أضف بيانات الاعتماد في js/supabase-client.js أولاً.');
      return { success: false };
    }

    const raw = localStorage.getItem('tailor_smart_v1');
    if (!raw) {
      alert('لا توجد بيانات في localStorage للترحيل.');
      return { success: false };
    }

    const localData = JSON.parse(raw);
    const customers = localData.customers || [];

    if (customers.length === 0) {
      alert('localStorage فارغ — لا يوجد شيء للترحيل.');
      return { success: false };
    }

    console.log(`[Migrate] بدء ترحيل ${customers.length} عميل…`);
    Utils.showToast('جارٍ الترحيل… لا تُغلق الصفحة', 'info', 15000);

    let migrated = 0;
    let errors   = 0;

    for (const customer of customers) {
      try {
        // ① Insert customer
        const { data: cRows, error: cErr } = await db
          .from('customers')
          .insert({
            name:  customer.name,
            phone: customer.phone  || '',
            notes: customer.notes  || '',
            unit:  customer.unit   || 'cm',
          })
          .select();
        if (cErr) throw new Error(`Customer insert: ${cErr.message}`);
        const newCustomerId = cRows[0].id;

        // ② Insert measurements
        const m = customer.measurements || {};
        const mFields = Object.fromEntries(
          Object.entries(m).filter(([k, v]) => v !== undefined && v !== null && v !== '')
        );
        if (Object.keys(mFields).length > 0) {
          const { error: mErr } = await db
            .from('measurements')
            .insert({ customer_id: newCustomerId, ...mFields });
          if (mErr) console.warn(`[Migrate] Measurements warning for ${customer.name}:`, mErr.message);
        }

        // ③ Insert orders + payments
        for (const order of (customer.orders || [])) {
          const fabricCost   = Number(order.fabricCost)   || 0;
          const tailoringFee = Number(order.tailoringFee) || 0;
          const paidAmount   = Number(order.paidAmount)   || 0;

          const { data: oRows, error: oErr } = await db
            .from('orders')
            .insert({
              customer_id:   newCustomerId,
              fabric_type:   order.fabricType   || '',
              fabric_cost:   fabricCost,
              tailoring_fee: tailoringFee,
              paid_amount:   paidAmount,
              status:        order.status        || 'pending_fabric',
              delivery_date: order.deliveryDate  || null,
              design_notes:  order.designNotes   || '',
            })
            .select();
          if (oErr) { console.warn('[Migrate] Order error:', oErr.message); continue; }
          const newOrderId = oRows[0].id;

          // ④ Insert payment records
          for (const payment of (order.payments || [])) {
            const { error: pErr } = await db
              .from('payments')
              .insert({
                order_id: newOrderId,
                amount:   Number(payment.amount) || 0,
                note:     payment.note || '',
              });
            if (pErr) console.warn('[Migrate] Payment error:', pErr.message);
          }
        }

        migrated++;
        console.log(`[Migrate] ✅ ${customer.name}`);
      } catch (err) {
        errors++;
        console.error(`[Migrate] ❌ ${customer.name}:`, err.message);
      }
    }

    const summary = `
✅ الترحيل اكتمل!
- تم ترحيل: ${migrated} عميل
- أخطاء: ${errors}
${errors > 0 ? '⚠️ راجع Console للتفاصيل.' : '🎉 جميع البيانات منقولة بنجاح!'}
    `.trim();

    console.log('[Migrate]', summary);
    alert(summary);

    if (migrated > 0 && errors === 0) {
      // Reload store from Supabase
      await Store.init();
      Router._navigate();
      Utils.showToast('تم الترحيل بنجاح ✅', 'success');
    }

    return { success: errors === 0, migrated, errors };
  },
};

// Make accessible from browser console
window.migrateToSupabase = () => Migrator.run();
