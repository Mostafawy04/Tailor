-- ═══════════════════════════════════════════════════════
--  Smart Tailor System — Multi-Tenant Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor → New Query
--  WARNING: This will RESET ALL existing data in these tables!
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── 0. RESET PREVIOUS TABLES ────────────────────────────
-- Execute this carefully; it will DROP all tailored data.
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS measurements CASCADE;
DROP TABLE IF EXISTS customers CASCADE;

-- ─── 1. CUSTOMERS ────────────────────────────────────────
CREATE TABLE customers (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  name       TEXT        NOT NULL,
  phone      TEXT,
  notes      TEXT,
  unit       TEXT        DEFAULT 'cm' CHECK (unit IN ('cm', 'inch')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and isolate by Authenticated user_id
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only manage their own customers" 
  ON customers FOR ALL 
  TO authenticated 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);

-- ─── 2. MEASUREMENTS ─────────────────────────────────────
CREATE TABLE measurements (
  id                 UUID  DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id        UUID  REFERENCES customers(id) ON DELETE CASCADE,
  user_id            UUID  NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  -- Body measurements
  height             FLOAT, weight FLOAT, chest FLOAT, waist FLOAT,
  hip                FLOAT, shoulder FLOAT, arm_length FLOAT, arm_girth FLOAT,
  wrist              FLOAT, front_torso FLOAT, back_torso FLOAT,
  garment_length     FLOAT, trouser_length FLOAT, thigh FLOAT,
  knee               FLOAT, calf FLOAT, ankle FLOAT,
  measurement_notes  TEXT,
  updated_at         TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id)
);

ALTER TABLE measurements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only manage their own measurements" 
  ON measurements FOR ALL TO authenticated 
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ─── 3. ORDERS ───────────────────────────────────────────
CREATE TABLE orders (
  id            UUID  DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id   UUID  NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  user_id       UUID  NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  fabric_type   TEXT,
  fabric_cost   FLOAT NOT NULL DEFAULT 0,
  tailoring_fee FLOAT NOT NULL DEFAULT 0,
  total_cost    FLOAT GENERATED ALWAYS AS (fabric_cost + tailoring_fee) STORED,
  paid_amount   FLOAT NOT NULL DEFAULT 0,
  balance       FLOAT GENERATED ALWAYS AS (fabric_cost + tailoring_fee - paid_amount) STORED,
  status        TEXT  NOT NULL DEFAULT 'pending_fabric'
                CHECK (status IN ('pending_fabric', 'sewing', 'fitting', 'completed')),
  delivery_date DATE,
  design_notes  TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only manage their own orders" 
  ON orders FOR ALL TO authenticated 
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ─── 4. PAYMENTS ─────────────────────────────────────────
CREATE TABLE payments (
  id         UUID  DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id   UUID  NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id    UUID  NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  amount     FLOAT NOT NULL CHECK (amount > 0),
  note       TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only manage their own payments" 
  ON payments FOR ALL TO authenticated 
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ─── INDEXES ─────────────────────────────────────────────
CREATE INDEX idx_customers_user      ON customers(user_id);
CREATE INDEX idx_measurements_cust   ON measurements(customer_id);
CREATE INDEX idx_orders_customer     ON orders(customer_id);
CREATE INDEX idx_payments_order      ON payments(order_id);
CREATE INDEX idx_orders_status       ON orders(status);
CREATE INDEX idx_orders_created      ON orders(created_at DESC);
