import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Account,
  AccountId,
  Transaction,
  FinancialSummary,
  WeeklyAuditRecord,
  AssetAllocationItem
} from '../types/finance';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'myBCA',
    name: 'myBCA',
    category: 'Liquid Cash',
    roleDescription: 'Primary Transaction Hub & Salary Depot',
    balance: 15000000,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'Superbank',
    name: 'Superbank',
    category: 'Liquid Cash',
    roleDescription: 'Credit Card Escrow Buffer (High Yield)',
    balance: 4200000,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'Livin',
    name: 'Livin Mandiri',
    category: 'Liquid Cash',
    roleDescription: 'Secondary Top-up Hub (E-Money / Tolls)',
    balance: 750000,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'Pluang',
    name: 'Pluang',
    category: 'Investment',
    roleDescription: 'Speculative / High-Risk Digital Assets',
    balance: 2500000,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'Bareksa',
    name: 'Bareksa',
    category: 'Investment',
    roleDescription: 'Fixed Income, Mutual Funds & Bonds',
    balance: 12000000,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'KrisFlyer_CC',
    name: 'BCA KrisFlyer CC',
    category: 'Credit Liability',
    roleDescription: 'Primary Spend Vehicle (5M Target)',
    balance: 3800000,
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    date: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0],
    type: 'expense',
    sourceAccount: 'KrisFlyer_CC',
    destAccount: 'Dining & Groceries',
    amount: 1250000,
    isCCSpend: true,
    notes: 'Supermarket & family dining'
  },
  {
    id: 'tx-2',
    date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
    type: 'expense',
    sourceAccount: 'KrisFlyer_CC',
    destAccount: 'Flight Booking',
    amount: 2550000,
    isCCSpend: true,
    notes: 'BCA KrisFlyer flight booking to Singapore'
  },
  {
    id: 'tx-3',
    date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    type: 'transfer',
    sourceAccount: 'myBCA',
    destAccount: 'Superbank',
    amount: 2000000,
    isCCSpend: false,
    notes: 'Fund Superbank CC escrow balance'
  },
  {
    id: 'tx-4',
    date: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0],
    type: 'transfer',
    sourceAccount: 'myBCA',
    destAccount: 'Livin',
    amount: 250000,
    isCCSpend: false,
    notes: 'Flazz & Toll e-money topup'
  }
];

// BRD 3.5 Dynamic Algorithmic Allocation Engine Constants
const MYBCA_CAP = 7500000;
const SUPERBANK_CAP = 15000000;
const LIVIN_CAP = 1500000;
const PLUANG_PCT = 0.05;

interface FinanceContextType {
  accounts: Account[];
  transactions: Transaction[];
  audits: WeeklyAuditRecord[];
  summary: FinancialSummary;
  isLoading: boolean;
  addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<void>;
  batchImportTransactions: (txs: Omit<Transaction, 'id'>[]) => Promise<void>;
  updateAccountBalance: (accountId: AccountId, newBalance: number) => Promise<void>;
  quickEscrowTransfer: () => Promise<void>;
  quickCCSettlement: () => Promise<void>;
  logWeeklyAudit: (notes?: string) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  resetToDefaultData: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('personal_finance_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('personal_finance_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [audits, setAudits] = useState<WeeklyAuditRecord[]>(() => {
    const saved = localStorage.getItem('personal_finance_audits');
    return saved ? JSON.parse(saved) : [];
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('personal_finance_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('personal_finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('personal_finance_audits', JSON.stringify(audits));
  }, [audits]);

  // Sync from Supabase on mount if configured
  useEffect(() => {
    async function loadFromSupabase() {
      if (!isSupabaseConfigured || !supabase) return;
      try {
        setIsLoading(true);
        const { data: dbAccounts } = await supabase.from('accounts').select('*');
        if (dbAccounts && dbAccounts.length > 0) {
          setAccounts(
            dbAccounts.map((a) => ({
              id: a.id as AccountId,
              name: a.name,
              category: a.category,
              roleDescription: a.role_description,
              balance: Number(a.balance),
              updatedAt: a.updated_at
            }))
          );
        }

        const { data: dbTxs } = await supabase.from('transactions').select('*').order('date', { ascending: false });
        if (dbTxs && dbTxs.length > 0) {
          setTransactions(
            dbTxs.map((t) => ({
              id: t.id,
              date: t.date,
              type: t.type,
              sourceAccount: t.source_account,
              destAccount: t.dest_account,
              amount: Number(t.amount),
              isCCSpend: Boolean(t.is_cc_spend),
              notes: t.notes,
              createdAt: t.created_at
            }))
          );
        }
      } catch (err) {
        console.error('Failed to sync from Supabase:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadFromSupabase();
  }, []);

  // Compute live Financial Metrics & Asset Allocation Spread
  const summary = useMemo<FinancialSummary>(() => {
    const myBCA = accounts.find((a) => a.id === 'myBCA')?.balance || 0;
    const superbank = accounts.find((a) => a.id === 'Superbank')?.balance || 0;
    const livin = accounts.find((a) => a.id === 'Livin')?.balance || 0;
    const pluang = accounts.find((a) => a.id === 'Pluang')?.balance || 0;
    const bareksa = accounts.find((a) => a.id === 'Bareksa')?.balance || 0;
    const ccDebt = accounts.find((a) => a.id === 'KrisFlyer_CC')?.balance || 0;

    const totalLiquidCash = myBCA + superbank + livin;
    const totalInvestments = pluang + bareksa;
    const totalGrossAssets = myBCA + superbank + livin + bareksa + pluang;
    const realNetWorth = totalLiquidCash + totalInvestments - ccDebt;

    // Escrow Health = Superbank Cash - CC Debt
    const escrowHealth = superbank - ccDebt;
    const escrowStatus = escrowHealth >= 0 ? 'healthy' : 'deficit';
    const escrowDeficitAmount = escrowHealth < 0 ? Math.abs(escrowHealth) : 0;

    // KrisFlyer Spend Calculation (Current Month)
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const krisflyerSpendMonth = transactions
      .filter((t) => {
        if (!t.isCCSpend) return false;
        const d = new Date(t.date);
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const krisflyerMilesEarned = Math.floor(krisflyerSpendMonth / 13500);
    const spendTarget = 5000000;

    // Determine Weekly Pacing
    const dayOfMonth = now.getDate();
    let pacingWeek = 1;
    let expectedPacingAmount = 1250000;

    if (dayOfMonth > 21) {
      pacingWeek = 4;
      expectedPacingAmount = 5000000;
    } else if (dayOfMonth > 14) {
      pacingWeek = 3;
      expectedPacingAmount = 3750000;
    } else if (dayOfMonth > 7) {
      pacingWeek = 2;
      expectedPacingAmount = 2500000;
    }

    const diff = krisflyerSpendMonth - expectedPacingAmount;
    let pacingStatus: 'ahead' | 'on_track' | 'behind' = 'on_track';
    if (diff > 250000) pacingStatus = 'ahead';
    else if (diff < -250000) pacingStatus = 'behind';

    const pacingPercent = Math.min(100, Math.round((krisflyerSpendMonth / spendTarget) * 100));

    // Dynamic Algorithmic Allocation Spread Engine (BRD 3.5)
    const myBcaTarget = Math.min(totalGrossAssets * 0.12, MYBCA_CAP);
    const superbankTarget = Math.min(totalGrossAssets * 0.25, SUPERBANK_CAP);
    const livinTarget = Math.min(totalGrossAssets * 0.02, LIVIN_CAP);
    const pluangTarget = totalGrossAssets * PLUANG_PCT;
    const bareksaTarget = Math.max(0, totalGrossAssets - (myBcaTarget + superbankTarget + livinTarget + pluangTarget));

    const targetAmounts: Record<AccountId, number> = {
      myBCA: myBcaTarget,
      Superbank: superbankTarget,
      Livin: livinTarget,
      Pluang: pluangTarget,
      Bareksa: bareksaTarget,
      KrisFlyer_CC: 0
    };

    const targetAccountIds: AccountId[] = ['myBCA', 'Superbank', 'Livin', 'Bareksa', 'Pluang'];

    const assetAllocations: AssetAllocationItem[] = targetAccountIds.map((id) => {
      const acc = accounts.find((a) => a.id === id);
      const balance = acc ? acc.balance : 0;
      const name = acc ? acc.name : id;
      const targetAmount = targetAmounts[id] || 0;

      const currentPercent = totalGrossAssets > 0 ? (balance / totalGrossAssets) * 100 : 0;
      const targetPercent = totalGrossAssets > 0 ? (targetAmount / totalGrossAssets) * 100 : 0;
      const variancePercent = currentPercent - targetPercent;

      let status: 'balanced' | 'overallocated' | 'underallocated' = 'balanced';
      if (variancePercent > 2.0) status = 'overallocated';
      else if (variancePercent < -2.0) status = 'underallocated';

      const rebalanceDelta = targetAmount - balance;

      const targetRangeMin = Math.max(0, parseFloat((targetPercent - 2.0).toFixed(1)));
      const targetRangeMax = parseFloat((targetPercent + 2.0).toFixed(1));

      return {
        id,
        name,
        balance,
        targetPercent: parseFloat(targetPercent.toFixed(1)),
        targetRangeMin,
        targetRangeMax,
        currentPercent,
        variancePercent,
        status,
        targetAmount,
        rebalanceDelta
      };
    });

    return {
      realNetWorth,
      totalLiquidCash,
      totalInvestments,
      totalGrossAssets,
      ccDebt,
      escrowHealth,
      escrowStatus,
      escrowDeficitAmount,
      krisflyerSpendMonth,
      krisflyerMilesEarned,
      spendTarget,
      pacingWeek,
      expectedPacingAmount,
      pacingStatus,
      pacingPercent,
      assetAllocations
    };
  }, [accounts, transactions]);

  // Helper to adjust accounts on transaction creation
  const processLedgerEffects = (
    currentAccounts: Account[],
    tx: Omit<Transaction, 'id'>
  ): Account[] => {
    return currentAccounts.map((acc) => {
      let balance = acc.balance;

      if (tx.type === 'expense') {
        if (acc.id === tx.sourceAccount) {
          if (acc.category === 'Credit Liability') {
            balance += tx.amount;
          } else {
            balance -= tx.amount;
          }
        }
      } else if (tx.type === 'transfer') {
        if (acc.id === tx.sourceAccount) balance -= tx.amount;
        if (acc.id === tx.destAccount) balance += tx.amount;
      } else if (tx.type === 'cc_settlement') {
        if (acc.id === tx.sourceAccount) balance -= tx.amount;
        if (acc.id === tx.destAccount) balance = Math.max(0, balance - tx.amount);
      } else if (tx.type === 'income') {
        if (acc.id === tx.destAccount) balance += tx.amount;
      }

      return {
        ...acc,
        balance,
        updatedAt: new Date().toISOString()
      };
    });
  };

  const addTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    const id = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const fullTx: Transaction = { ...newTx, id };

    setTransactions((prev) => [fullTx, ...prev]);
    setAccounts((prev) => processLedgerEffects(prev, newTx));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('transactions').insert([
          {
            id,
            date: fullTx.date,
            type: fullTx.type,
            source_account: fullTx.sourceAccount,
            dest_account: fullTx.destAccount,
            amount: fullTx.amount,
            is_cc_spend: fullTx.isCCSpend,
            notes: fullTx.notes
          }
        ]);

        const updatedAccs = processLedgerEffects(accounts, newTx);
        for (const acc of updatedAccs) {
          await supabase.from('accounts').upsert({
            id: acc.id,
            name: acc.name,
            category: acc.category,
            role_description: acc.roleDescription,
            balance: acc.balance,
            updated_at: acc.updatedAt
          });
        }
      } catch (err) {
        console.error('Supabase write error:', err);
      }
    }
  };

  const batchImportTransactions = async (newTxs: Omit<Transaction, 'id'>[]) => {
    let currentAccs = [...accounts];
    const createdTxs: Transaction[] = [];

    for (const tx of newTxs) {
      const id = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      const fullTx: Transaction = { ...tx, id };
      createdTxs.push(fullTx);
      currentAccs = processLedgerEffects(currentAccs, tx);
    }

    setTransactions((prev) => [...createdTxs, ...prev]);
    setAccounts(currentAccs);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('transactions').insert(
          createdTxs.map((t) => ({
            id: t.id,
            date: t.date,
            type: t.type,
            source_account: t.sourceAccount,
            dest_account: t.destAccount,
            amount: t.amount,
            is_cc_spend: t.isCCSpend,
            notes: t.notes
          }))
        );

        for (const acc of currentAccs) {
          await supabase.from('accounts').upsert({
            id: acc.id,
            name: acc.name,
            category: acc.category,
            role_description: acc.roleDescription,
            balance: acc.balance,
            updated_at: acc.updatedAt
          });
        }
      } catch (err) {
        console.error('Supabase batch write error:', err);
      }
    }
  };

  const updateAccountBalance = async (accountId: AccountId, newBalance: number) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? { ...acc, balance: newBalance, updatedAt: new Date().toISOString() }
          : acc
      )
    );

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('accounts')
          .update({ balance: newBalance, updated_at: new Date().toISOString() })
          .eq('id', accountId);
      } catch (err) {
        console.error('Supabase update error:', err);
      }
    }
  };

  const quickEscrowTransfer = async () => {
    if (summary.escrowStatus !== 'deficit' || summary.escrowDeficitAmount <= 0) return;
    await addTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'transfer',
      sourceAccount: 'myBCA',
      destAccount: 'Superbank',
      amount: summary.escrowDeficitAmount,
      isCCSpend: false,
      notes: 'Automated 1-Click Escrow Rebalance (myBCA → Superbank)'
    });
  };

  const quickCCSettlement = async () => {
    if (summary.ccDebt <= 0) return;
    const settleAmount = summary.ccDebt;
    await addTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'cc_settlement',
      sourceAccount: 'Superbank',
      destAccount: 'KrisFlyer_CC',
      amount: settleAmount,
      isCCSpend: false,
      notes: 'Automated 1-Click Credit Card Bill Settlement (Superbank → BCA CC)'
    });
  };

  const deleteTransaction = async (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('transactions').delete().eq('id', id);
      } catch (err) {
        console.error('Supabase delete error:', err);
      }
    }
  };

  const logWeeklyAudit = async (notes?: string) => {
    const auditRecord: WeeklyAuditRecord = {
      id: `audit-${Date.now()}`,
      auditDate: new Date().toISOString(),
      netWorth: summary.realNetWorth,
      escrowHealth: summary.escrowHealth,
      krisflyerSpend: summary.krisflyerSpendMonth,
      milesEarned: summary.krisflyerMilesEarned,
      notes
    };

    setAudits((prev) => [auditRecord, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('weekly_audits').insert([
          {
            id: auditRecord.id,
            audit_date: auditRecord.auditDate,
            net_worth: auditRecord.netWorth,
            escrow_health: auditRecord.escrowHealth,
            krisflyer_spend: auditRecord.krisflyerSpend,
            miles_earned: auditRecord.milesEarned,
            notes: auditRecord.notes
          }
        ]);
      } catch (err) {
        console.error('Supabase audit save error:', err);
      }
    }
  };

  const resetToDefaultData = () => {
    localStorage.removeItem('personal_finance_accounts');
    localStorage.removeItem('personal_finance_transactions');
    localStorage.removeItem('personal_finance_audits');
    setAccounts(INITIAL_ACCOUNTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setAudits([]);
  };

  return (
    <FinanceContext.Provider
      value={{
        accounts,
        transactions,
        audits,
        summary,
        isLoading,
        addTransaction,
        batchImportTransactions,
        updateAccountBalance,
        quickEscrowTransfer,
        quickCCSettlement,
        logWeeklyAudit,
        deleteTransaction,
        resetToDefaultData
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
