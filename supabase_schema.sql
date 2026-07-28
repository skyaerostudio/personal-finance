-- Personal Wealth & CC Rewards Hub - Supabase Schema
-- Run this SQL in your Supabase SQL Editor to set up tables and default permissions.

-- 1. ACCOUNTS TABLE
CREATE TABLE IF NOT EXISTS public.accounts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Liquid Cash', 'Investment', 'Credit Liability')),
    role_description TEXT NOT NULL,
    balance NUMERIC(20, 2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial accounts as per BRD requirements
INSERT INTO public.accounts (id, name, category, role_description, balance) VALUES
    ('myBCA', 'myBCA', 'Liquid Cash', 'Primary Transaction Hub & Salary Depot', 15000000.00),
    ('Superbank', 'Superbank', 'Liquid Cash', 'Credit Card Escrow Buffer (High Yield)', 4200000.00),
    ('Livin', 'Livin Mandiri', 'Liquid Cash', 'Secondary Top-up Hub (E-Money / Tolls)', 750000.00),
    ('Pluang', 'Pluang', 'Investment', 'Speculative / High-Risk Digital Assets', 2500000.00),
    ('Bareksa', 'Bareksa', 'Investment', 'Fixed Income, Mutual Funds & Bonds', 12000000.00),
    ('KrisFlyer_CC', 'BCA KrisFlyer CC', 'Credit Liability', 'Primary Spend Vehicle (5M Target)', 3800000.00)
ON CONFLICT (id) DO NOTHING;

-- 2. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    type TEXT NOT NULL CHECK (type IN ('expense', 'transfer', 'cc_settlement', 'investment_rebalance', 'income')),
    source_account TEXT NOT NULL,
    dest_account TEXT NOT NULL,
    amount NUMERIC(20, 2) NOT NULL CHECK (amount > 0),
    is_cc_spend BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial transaction history
INSERT INTO public.transactions (date, type, source_account, dest_account, amount, is_cc_spend, notes) VALUES
    (CURRENT_DATE - INTERVAL '5 days', 'expense', 'KrisFlyer_CC', 'Dining & Groceries', 1250000.00, true, 'Weekly supermarket & dining out'),
    (CURRENT_DATE - INTERVAL '3 days', 'expense', 'KrisFlyer_CC', 'Travel & Flights', 2550000.00, true, 'Flight booking to Singapore'),
    (CURRENT_DATE - INTERVAL '2 days', 'transfer', 'myBCA', 'Superbank', 2000000.00, false, 'Superbank escrow buffer top-up'),
    (CURRENT_DATE - INTERVAL '1 day', 'transfer', 'myBCA', 'Livin', 250000.00, false, 'E-Money toll auto top-up')
ON CONFLICT DO NOTHING;

-- 3. WEEKLY AUDITS LOG
CREATE TABLE IF NOT EXISTS public.weekly_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_date TIMESTAMPTZ DEFAULT NOW(),
    net_worth NUMERIC(20, 2) NOT NULL,
    escrow_health NUMERIC(20, 2) NOT NULL,
    krisflyer_spend NUMERIC(20, 2) NOT NULL,
    miles_earned INTEGER NOT NULL,
    notes TEXT
);

-- Enable Row Level Security (RLS) - Allow public access for simple deployment
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_audits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write access to accounts" ON public.accounts FOR ALL USING (true);
CREATE POLICY "Allow public read/write access to transactions" ON public.transactions FOR ALL USING (true);
CREATE POLICY "Allow public read/write access to weekly_audits" ON public.weekly_audits FOR ALL USING (true);
