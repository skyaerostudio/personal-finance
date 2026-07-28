export type AccountId = 'myBCA' | 'Superbank' | 'Livin' | 'Pluang' | 'Bareksa' | 'KrisFlyer_CC';

export type AccountCategory = 'Liquid Cash' | 'Investment' | 'Credit Liability';

export interface Account {
  id: AccountId;
  name: string;
  category: AccountCategory;
  roleDescription: string;
  balance: number;
  updatedAt: string;
}

export type TransactionType = 'expense' | 'transfer' | 'cc_settlement' | 'investment_rebalance' | 'income';

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  sourceAccount: AccountId | string;
  destAccount: AccountId | string;
  amount: number;
  isCCSpend: boolean;
  notes?: string;
  createdAt?: string;
}

export interface WeeklyAuditRecord {
  id: string;
  auditDate: string;
  netWorth: number;
  escrowHealth: number;
  krisflyerSpend: number;
  milesEarned: number;
  notes?: string;
}

export interface AssetAllocationItem {
  id: AccountId;
  name: string;
  balance: number;
  targetPercent: number;
  targetRangeMin: number;
  targetRangeMax: number;
  currentPercent: number;
  variancePercent: number;
  status: 'balanced' | 'overallocated' | 'underallocated';
  targetAmount: number;
  rebalanceDelta: number; // positive = needs funding, negative = excess to move
}

export interface FinancialSummary {
  realNetWorth: number;
  totalLiquidCash: number;
  totalInvestments: number;
  totalGrossAssets: number;
  ccDebt: number;
  escrowHealth: number;
  escrowStatus: 'healthy' | 'deficit';
  escrowDeficitAmount: number;
  krisflyerSpendMonth: number;
  krisflyerMilesEarned: number;
  spendTarget: number;
  pacingWeek: number;
  expectedPacingAmount: number;
  pacingStatus: 'ahead' | 'on_track' | 'behind';
  pacingPercent: number;
  assetAllocations: AssetAllocationItem[];
}
