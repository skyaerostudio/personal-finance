import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Plane,
  TrendingUp,
  CreditCard,
  Building2,
  PieChart,
  ArrowRightLeft,
  Calendar,
  Sparkles,
  Zap,
  Coins
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatIDR, formatIDRCompact, formatDate } from '../utils/formatters';
import { checkPaydayWindow } from '../utils/dateUtils';
import { AccountId } from '../types/finance';
import { AssetAllocationChart } from './AssetAllocationChart';

interface DashboardProps {
  onOpenTransactionModal: (defaultType?: string) => void;
  onOpenExcelModal: () => void;
  onOpenAccountEdit: (accountId: AccountId) => void;
  onStartSundayAudit: () => void;
  onOpenPaydayWizard: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenTransactionModal,
  onOpenExcelModal,
  onOpenAccountEdit,
  onStartSundayAudit,
  onOpenPaydayWizard
}) => {
  const { accounts, transactions, summary, quickEscrowTransfer, quickCCSettlement, deleteTransaction } = useFinance();
  const paydayInfo = checkPaydayWindow();

  return (
    <div className="space-y-6">
      {/* 0. DYNAMIC PAYDAY DISBURSAL BANNER (BRD Section 4.4 Engine) */}
      {paydayInfo.isPaydayWindow ? (
        <div className="glass-panel p-4 border-indigo-500/40 bg-gradient-to-r from-indigo-950/60 via-[#121629] to-indigo-950/30 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl shadow-indigo-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0 text-indigo-400">
              <Coins className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="badge badge-indigo font-mono">
                  {paydayInfo.isPaydayToday ? '💰 Payday Detected!' : '🗓️ Upcoming Payday Alert'}
                </span>
                <span className="text-xs text-indigo-300">
                  Last Working Day: {paydayInfo.lastWorkingDayFormatted}
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-1 font-medium">
                Ready to disburse your salary using your 14.5M allocation rules (31% Bareksa | 59% Superbank | 3.5% Pluang)?
              </p>
            </div>
          </div>

          <button
            onClick={onOpenPaydayWizard}
            className="shrink-0 py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            Process Payday Disbursal
          </button>
        </div>
      ) : null}

      {/* 1. ESCROW HEALTH ALERT BANNER (If Deficit) */}
      {summary.escrowStatus === 'deficit' ? (
        <div className="glass-panel p-5 border-rose-500/40 bg-gradient-to-r from-rose-950/40 via-[#161220] to-rose-950/20 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl shadow-rose-950/30">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-rose-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="badge badge-rose">Escrow Deficit Warning</span>
                <span className="text-xs text-rose-300 font-mono">Superbank Balance &lt; KrisFlyer CC Debt</span>
              </div>
              <h3 className="text-base font-bold mt-1 text-rose-100">
                Action Required: Move {formatIDR(summary.escrowDeficitAmount)} from myBCA to Superbank
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Superbank holds {formatIDR(accounts.find((a) => a.id === 'Superbank')?.balance || 0)} but outstanding CC debt is {formatIDR(summary.ccDebt)}. Fund your escrow buffer to earn maximum high-yield interest safely.
              </p>
            </div>
          </div>

          <button
            onClick={quickEscrowTransfer}
            className="btn-emerald shrink-0 py-2.5 px-4 text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
          >
            <Zap className="w-4 h-4 fill-white" />
            1-Click Transfer {formatIDRCompact(summary.escrowDeficitAmount)}
          </button>
        </div>
      ) : (
        <div className="glass-panel p-4 border-emerald-500/30 bg-emerald-950/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="badge badge-emerald">Escrow System Healthy</span>
                <span className="text-xs text-emerald-400 font-semibold font-mono">
                  + {formatIDR(summary.escrowHealth)} Buffer
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Superbank holds {formatIDR(accounts.find((a) => a.id === 'Superbank')?.balance || 0)}, fully covering your {formatIDR(summary.ccDebt)} CC debt.
              </p>
            </div>
          </div>

          {summary.ccDebt > 0 && (
            <button
              onClick={quickCCSettlement}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Settle CC Bill
            </button>
          )}
        </div>
      )}

      {/* 2. TOP METRICS GRID: NET WORTH & KRISFLYER PACING */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Real Net Worth Overview Card (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 relative overflow-hidden bg-gradient-to-br from-[#121829] via-[#0f1422] to-[#171d33]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-dim)]">Real Net Worth</span>
              <p className="text-xs text-[var(--text-muted)]">(Cash + Investments) - CC Debt</p>
            </div>
            <span className="badge badge-indigo text-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Reconciled
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight amount-font">
              {formatIDR(summary.realNetWorth)}
            </h2>
          </div>

          {/* Breakdown Stat Pills */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border-glass)]">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1">
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                Liquid Cash
              </div>
              <div className="text-sm font-bold text-white amount-font">
                {formatIDRCompact(summary.totalLiquidCash)}
              </div>
              <span className="text-[10px] text-[var(--text-dim)]">myBCA, Superbank, Livin</span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                Investments
              </div>
              <div className="text-sm font-bold text-white amount-font">
                {formatIDRCompact(summary.totalInvestments)}
              </div>
              <span className="text-[10px] text-[var(--text-dim)]">Pluang & Bareksa</span>
            </div>

            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20">
              <div className="flex items-center gap-1.5 text-xs text-rose-300 mb-1">
                <CreditCard className="w-3.5 h-3.5 text-rose-400" />
                CC Liabilities
              </div>
              <div className="text-sm font-bold text-rose-400 amount-font">
                - {formatIDRCompact(summary.ccDebt)}
              </div>
              <span className="text-[10px] text-rose-300/70">BCA KrisFlyer CC</span>
            </div>
          </div>
        </div>

        {/* KrisFlyer Miles Rewards & Pacing Tracker (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 bg-gradient-to-br from-[#15132b] via-[#101024] to-[#1b1738] relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                <Plane className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">KrisFlyer Rewards</h3>
                <span className="text-[11px] text-[var(--text-muted)]">5M IDR Spend Target</span>
              </div>
            </div>

            {/* Pacing Status Badge */}
            {summary.pacingStatus === 'ahead' && (
              <span className="badge badge-emerald">Ahead of Pace</span>
            )}
            {summary.pacingStatus === 'on_track' && (
              <span className="badge badge-indigo">On Track</span>
            )}
            {summary.pacingStatus === 'behind' && (
              <span className="badge badge-amber">Behind Pace</span>
            )}
          </div>

          {/* Miles Counter Hero */}
          <div className="my-4 p-4 rounded-xl bg-violet-950/30 border border-violet-500/20 flex items-center justify-between">
            <div>
              <span className="text-xs text-violet-300 font-medium">Estimated Miles Earned</span>
              <div className="text-2xl font-extrabold text-white flex items-baseline gap-1.5 amount-font">
                <span>{summary.krisflyerMilesEarned.toLocaleString()}</span>
                <span className="text-xs font-bold text-violet-400">Miles</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)]">Conversion Rate</span>
              <p className="text-xs font-mono font-semibold text-violet-300">13,500 IDR = 1 Mile</p>
            </div>
          </div>

          {/* Spend Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[var(--text-muted)]">
                {formatIDR(summary.krisflyerSpendMonth)} spent
              </span>
              <span className="text-violet-300">{summary.pacingPercent}% of 5M Target</span>
            </div>

            <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden p-0.5 border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${summary.pacingPercent}%` }}
              ></div>
            </div>

            {/* Weekly Target Milestone Indicator */}
            <div className="flex justify-between text-[10px] text-[var(--text-dim)] pt-1">
              <span>W1: 1.25M</span>
              <span>W2: 2.5M</span>
              <span>W3: 3.75M</span>
              <span>W4: 5.0M Target</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TARGET ASSET ALLOCATION SPREAD ENGINE (BRD SECTION 3.5) */}
      <AssetAllocationChart />

      {/* 4. QUICK ACTION BAR & SHORTCUTS */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => onOpenTransactionModal('expense')}
          className="glass-panel p-3.5 flex items-center gap-3 text-left hover:border-indigo-500/50 transition group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition">
            <CreditCard className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Log CC Spend</span>
            <span className="text-[10px] text-[var(--text-muted)]">Track KrisFlyer miles</span>
          </div>
        </button>

        <button
          onClick={() => onOpenTransactionModal('transfer')}
          className="glass-panel p-3.5 flex items-center gap-3 text-left hover:border-emerald-500/50 transition group"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:scale-105 transition">
            <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Fund Escrow</span>
            <span className="text-[10px] text-[var(--text-muted)]">myBCA → Superbank</span>
          </div>
        </button>

        <button
          onClick={onOpenPaydayWizard}
          className="glass-panel p-3.5 flex items-center gap-3 text-left hover:border-indigo-500/50 transition group bg-indigo-950/20"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition">
            <Coins className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Process Payday</span>
            <span className="text-[10px] text-indigo-300/80">31/59/3.5 Rule Engine</span>
          </div>
        </button>

        <button
          onClick={onOpenExcelModal}
          className="glass-panel p-3.5 flex items-center gap-3 text-left hover:border-violet-500/50 transition group"
        >
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center group-hover:scale-105 transition">
            <PieChart className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Batch Excel Log</span>
            <span className="text-[10px] text-[var(--text-muted)]">Upload spreadsheet</span>
          </div>
        </button>

        <button
          onClick={onStartSundayAudit}
          className="glass-panel p-3.5 flex items-center gap-3 text-left hover:border-amber-500/50 transition group bg-gradient-to-r from-amber-950/20 to-transparent"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:scale-105 transition">
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Sunday Audit</span>
            <span className="text-[10px] text-amber-300/80">15-Min Review</span>
          </div>
        </button>
      </div>

      {/* 5. ACCOUNTS GRID (6 Accounts) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-400" />
            Tracked Accounts & Assets
          </h3>
          <span className="text-xs text-[var(--text-muted)]">Click balance to edit mark-to-market</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => {
            const isCC = account.id === 'KrisFlyer_CC';
            const isEscrow = account.id === 'Superbank';
            const isInvestment = account.category === 'Investment';

            return (
              <div
                key={account.id}
                onClick={() => onOpenAccountEdit(account.id)}
                className="glass-panel glass-panel-hover p-4 cursor-pointer relative overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-white group-hover:text-indigo-300 transition">
                      {account.name}
                    </span>
                    <span
                      className={`badge text-[10px] ${
                        isCC
                          ? 'badge-rose'
                          : isEscrow
                          ? 'badge-emerald'
                          : isInvestment
                          ? 'badge-indigo'
                          : 'badge-amber'
                      }`}
                    >
                      {account.category}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-1">{account.roleDescription}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-glass)] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider block">Balance</span>
                    <span
                      className={`text-base font-extrabold amount-font ${
                        isCC ? 'text-rose-400' : 'text-white'
                      }`}
                    >
                      {isCC ? `- ${formatIDR(account.balance)}` : formatIDR(account.balance)}
                    </span>
                  </div>
                  <span className="text-[11px] text-indigo-400 font-semibold opacity-0 group-hover:opacity-100 transition">
                    Edit →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. RECENT TRANSACTIONS LEDGER FEED */}
      <div className="glass-panel p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
              Double-Entry Ledger Feed
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Transfers & Bill payments do not count as operational expenses</p>
          </div>
          <button
            onClick={() => onOpenTransactionModal()}
            className="btn-secondary text-xs py-1.5 px-3 self-start sm:self-auto"
          >
            + Add Transaction
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-[var(--border-glass)] rounded-xl">
            <p className="text-xs text-[var(--text-muted)]">No transactions recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-white">
              <thead>
                <tr className="border-b border-[var(--border-glass)] text-[var(--text-dim)] uppercase tracking-wider text-[10px]">
                  <th className="pb-3 px-2">Date</th>
                  <th className="pb-3 px-2">Type</th>
                  <th className="pb-3 px-2">Source → Dest</th>
                  <th className="pb-3 px-2 text-right">Amount</th>
                  <th className="pb-3 px-2 text-center">KrisFlyer Spend</th>
                  <th className="pb-3 px-2">Notes</th>
                  <th className="pb-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-glass)]">
                {transactions.map((tx) => {
                  return (
                    <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3 px-2 text-[var(--text-muted)] font-mono whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`badge text-[10px] ${
                            tx.type === 'expense'
                              ? 'badge-rose'
                              : tx.type === 'transfer'
                              ? 'badge-indigo'
                              : tx.type === 'cc_settlement'
                              ? 'badge-emerald'
                              : 'badge-amber'
                          }`}
                        >
                          {tx.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-semibold">
                        <span className="text-white">{tx.sourceAccount}</span>
                        <span className="text-[var(--text-dim)] mx-1">→</span>
                        <span className="text-[var(--text-muted)]">{tx.destAccount}</span>
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold amount-font">
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        {tx.isCCSpend ? (
                          <span className="badge badge-emerald text-[9px]">Eligible (+Miles)</span>
                        ) : (
                          <span className="text-[10px] text-[var(--text-dim)]">-</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-[var(--text-muted)] max-w-xs truncate">
                        {tx.notes || '-'}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => deleteTransaction(tx.id)}
                          className="text-rose-400/60 hover:text-rose-400 text-xs px-2 py-1"
                          title="Delete transaction"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
