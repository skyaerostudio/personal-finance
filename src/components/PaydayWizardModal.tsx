import React, { useState, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  Building2,
  TrendingUp,
  ShieldCheck,
  Coins,
  ArrowRight,
  Sparkles,
  PieChart,
  Calculator,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFinance } from '../context/FinanceContext';
import { formatIDR, formatIDRCompact } from '../utils/formatters';
import { AccountId } from '../types/finance';

interface PaydayWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AllocationRule {
  id: AccountId;
  name: string;
  category: string;
  defaultPercent: number;
  description: string;
  color: string;
  borderColor: string;
  bgColor: string;
}

const DEFAULT_RULES: AllocationRule[] = [
  {
    id: 'Bareksa',
    name: 'Bareksa',
    category: 'Core Investment',
    defaultPercent: 31.0,
    description: 'Fixed Income, Mutual Funds & Bonds compounding',
    color: 'text-indigo-400',
    borderColor: 'border-indigo-500/30',
    bgColor: 'bg-indigo-500/10'
  },
  {
    id: 'Superbank',
    name: 'Superbank',
    category: 'CC Escrow & Operating Buffer',
    defaultPercent: 59.0,
    description: 'High-yield escrow buffer for CC spend & bills',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    bgColor: 'bg-emerald-500/10'
  },
  {
    id: 'Pluang',
    name: 'Pluang',
    category: 'Speculative Investment',
    defaultPercent: 3.5,
    description: 'High-risk / Volatile digital assets portfolio',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/30',
    bgColor: 'bg-amber-500/10'
  },
  {
    id: 'myBCA',
    name: 'myBCA',
    category: 'Liquid Reserve (Retained)',
    defaultPercent: 6.5,
    description: 'Retained in primary operational account',
    color: 'text-blue-400',
    borderColor: 'border-blue-500/30',
    bgColor: 'bg-blue-500/10'
  }
];

export const PaydayWizardModal: React.FC<PaydayWizardModalProps> = ({ isOpen, onClose }) => {
  const { accounts, batchImportTransactions, addTransaction } = useFinance();

  const [incomeAmount, setIncomeAmount] = useState<number>(14500000);
  const [logIncomeFirst, setLogIncomeFirst] = useState<boolean>(true);
  const [percentages, setPercentages] = useState<{ [key in AccountId]?: number }>({
    Bareksa: 31.0,
    Superbank: 59.0,
    Pluang: 3.5,
    myBCA: 6.5
  });

  const [step, setStep] = useState<'configure' | 'success'>('configure');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const myBcaBalance = useMemo(() => {
    return accounts.find((a) => a.id === 'myBCA')?.balance || 0;
  }, [accounts]);

  // Compute calculated amounts for each account rule
  const allocations = useMemo(() => {
    return DEFAULT_RULES.map((rule) => {
      const pct = percentages[rule.id] ?? rule.defaultPercent;
      const amount = Math.round((incomeAmount * pct) / 100);
      return {
        ...rule,
        percent: pct,
        amount
      };
    });
  }, [incomeAmount, percentages]);

  const totalPercent = useMemo(() => {
    return Object.values(percentages).reduce((sum, v) => sum + (v || 0), 0);
  }, [percentages]);

  if (!isOpen) return null;

  const handlePercentageChange = (id: AccountId, val: number) => {
    setPercentages((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(100, val))
    }));
  };

  const handleResetPercentages = () => {
    setPercentages({
      Bareksa: 31.0,
      Superbank: 59.0,
      Pluang: 3.5,
      myBCA: 6.5
    });
  };

  const handleExecuteDisbursal = async () => {
    try {
      setIsSubmitting(true);
      const today = new Date().toISOString().split('T')[0];
      const newTxs: Array<Parameters<typeof addTransaction>[0]> = [];

      // 1. Log Salary Income First if toggled
      if (logIncomeFirst) {
        newTxs.push({
          date: today,
          type: 'income',
          sourceAccount: 'Salary / Employer',
          destAccount: 'myBCA',
          amount: incomeAmount,
          isCCSpend: false,
          notes: `Monthly Salary Credit (${formatIDRCompact(incomeAmount)})`
        });
      }

      // 2. Post transfer transactions from myBCA to destination accounts (excluding retained myBCA)
      allocations.forEach((alloc) => {
        if (alloc.id !== 'myBCA' && alloc.amount > 0) {
          newTxs.push({
            date: today,
            type: 'transfer',
            sourceAccount: 'myBCA',
            destAccount: alloc.id,
            amount: alloc.amount,
            isCCSpend: false,
            notes: `Payday Disbursal (${alloc.percent}% to ${alloc.name})`
          });
        }
      });

      await batchImportTransactions(newTxs);

      // Trigger Confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setStep('success');
    } catch (err) {
      console.error('Payday Disbursal failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep('configure');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                Payday Disbursal Wizard
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Engine 4.4
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Automates salary routing to optimize asset allocation & escrow health
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {step === 'configure' ? (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

            {/* 1. Salary Input Card */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Incoming Salary Amount (IDR)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Source: myBCA (Current Balance: {formatIDR(myBcaBalance)})
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    IDR
                  </span>
                  <input
                    type="number"
                    value={incomeAmount || ''}
                    onChange={(e) => setIncomeAmount(Number(e.target.value))}
                    className="w-full sm:w-48 pl-10 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-right font-bold text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                    placeholder="14500000"
                  />
                </div>
              </div>

              {/* Toggle to log salary first */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-800/80">
                <input
                  type="checkbox"
                  id="logSalaryToggle"
                  checked={logIncomeFirst}
                  onChange={(e) => setLogIncomeFirst(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="logSalaryToggle" className="text-xs text-slate-300 cursor-pointer">
                  Log incoming salary ({formatIDRCompact(incomeAmount)}) to <span className="text-indigo-400 font-semibold">myBCA</span> first
                </label>
              </div>
            </div>

            {/* 2. Allocation Rules Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-indigo-400" />
                  Target Disbursal Breakdown
                </h3>
                <button
                  onClick={handleResetPercentages}
                  className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" /> Reset Default (31/59/3.5/6.5)
                </button>
              </div>

              <div className="space-y-2.5">
                {allocations.map((alloc) => (
                  <div
                    key={alloc.id}
                    className={`p-3.5 rounded-xl border ${alloc.borderColor} ${alloc.bgColor} transition-all`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-sm text-slate-100`}>{alloc.name}</span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900/60 ${alloc.color} border border-slate-700/50`}>
                            {alloc.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{alloc.description}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        {/* Percentage Slider / Input */}
                        <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="100"
                            value={alloc.percent}
                            onChange={(e) => handlePercentageChange(alloc.id, Number(e.target.value))}
                            className="w-12 bg-transparent text-right font-mono font-bold text-xs text-slate-100 focus:outline-none"
                          />
                          <span className="text-xs font-mono text-slate-400">%</span>
                        </div>

                        {/* Computed IDR Amount */}
                        <div className="text-right min-w-[110px]">
                          <span className="text-sm font-bold text-slate-100 font-mono block">
                            {formatIDR(alloc.amount)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {alloc.id === 'myBCA' ? 'Retained' : `Transfer from myBCA`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Check */}
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                <span className="text-slate-400">Total Allocation:</span>
                <span className={`font-mono font-bold ${Math.abs(totalPercent - 100) < 0.1 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {totalPercent.toFixed(1)}% ({formatIDR(incomeAmount)})
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDisbursal}
                disabled={isSubmitting || incomeAmount <= 0}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-lg shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <>Executing Transfers...</>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Execute Payday Disbursal ({formatIDRCompact(incomeAmount)})
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Success Confirmation */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-100">Payday Disbursal Complete!</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Your monthly income of <span className="text-emerald-400 font-semibold">{formatIDR(incomeAmount)}</span> has been successfully disbursed across your target portfolio.
              </p>
            </div>

            {/* Summary List */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-left space-y-2 max-w-md mx-auto">
              {allocations.map((alloc) => (
                <div key={alloc.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/40 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span className="font-semibold text-slate-200">{alloc.name} ({alloc.percent}%)</span>
                  </div>
                  <span className="font-mono text-slate-300 font-bold">{formatIDR(alloc.amount)}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleClose}
              className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-lg shadow-emerald-600/30 transition-all"
            >
              Done & View Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
