import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  Plane,
  ArrowRight,
  ArrowLeft,
  FileSpreadsheet,
  Upload,
  Download,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFinance } from '../context/FinanceContext';
import { formatIDR, formatIDRCompact } from '../utils/formatters';
import { parseExcelOrCsvFile, downloadExcelTemplate } from '../utils/excelParser';

interface SundayAuditWizardProps {
  onComplete: () => void;
}

export const SundayAuditWizard: React.FC<SundayAuditWizardProps> = ({ onComplete }) => {
  const { accounts, summary, updateAccountBalance, quickEscrowTransfer, batchImportTransactions, logWeeklyAudit } = useFinance();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [ccBalanceInput, setCcBalanceInput] = useState<string>(
    (accounts.find((a) => a.id === 'KrisFlyer_CC')?.balance || 0).toString()
  );
  const [pluangInput, setPluangInput] = useState<string>(
    (accounts.find((a) => a.id === 'Pluang')?.balance || 0).toString()
  );
  const [bareksaInput, setBareksaInput] = useState<string>(
    (accounts.find((a) => a.id === 'Bareksa')?.balance || 0).toString()
  );

  const [auditNotes, setAuditNotes] = useState<string>('Sunday Weekly Financial Check-in');
  const [excelMsg, setExcelMsg] = useState<string>('');
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Step 1: Handle Excel Upload
  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const rows = await parseExcelOrCsvFile(file);
      if (rows.length > 0) {
        await batchImportTransactions(rows);
        setExcelMsg(`Imported ${rows.length} weekly transactions from ${file.name}`);
      }
    } catch (err) {
      console.error(err);
      setExcelMsg('Failed to parse spreadsheet file.');
    }
  };

  const handleNextStep = async () => {
    if (currentStep === 1) {
      const val = parseFloat(ccBalanceInput);
      if (!isNaN(val) && val >= 0) {
        await updateAccountBalance('KrisFlyer_CC', val);
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      const pVal = parseFloat(pluangInput);
      const bVal = parseFloat(bareksaInput);
      if (!isNaN(pVal) && pVal >= 0) await updateAccountBalance('Pluang', pVal);
      if (!isNaN(bVal) && bVal >= 0) await updateAccountBalance('Bareksa', bVal);
      setCurrentStep(4);
    } else if (currentStep === 4) {
      await logWeeklyAudit(auditNotes);
      setIsFinished(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Wizard Step Progress Header */}
      <div className="glass-panel p-6 bg-gradient-to-r from-[#121829] via-[#0f1422] to-[#171d33]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">Sunday Audit Mode</h2>
              <p className="text-xs text-[var(--text-muted)]">15-minute weekly financial reconciliation workflow</p>
            </div>
          </div>

          <span className="badge badge-amber text-xs">Step {currentStep} of 4</span>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[var(--border-glass)]">
          <div
            className={`p-2 rounded-lg text-center text-xs font-bold transition ${
              currentStep >= 1 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-[var(--text-dim)]'
            }`}
          >
            1. CC & Excel
          </div>
          <div
            className={`p-2 rounded-lg text-center text-xs font-bold transition ${
              currentStep >= 2 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-[var(--text-dim)]'
            }`}
          >
            2. Escrow Check
          </div>
          <div
            className={`p-2 rounded-lg text-center text-xs font-bold transition ${
              currentStep >= 3 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-[var(--text-dim)]'
            }`}
          >
            3. Investments
          </div>
          <div
            className={`p-2 rounded-lg text-center text-xs font-bold transition ${
              currentStep >= 4 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-[var(--text-dim)]'
            }`}
          >
            4. Spend Pacing
          </div>
        </div>
      </div>

      {/* FINISHED CELEBRATION SUMMARY */}
      {isFinished ? (
        <div className="glass-panel p-8 text-center space-y-6 bg-gradient-to-b from-emerald-950/20 to-transparent border-emerald-500/40">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-white">Sunday Audit Completed!</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Your accounts have been reconciled, escrow buffer secured, and net worth updated.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <span className="text-xs text-[var(--text-muted)] block">Reconciled Net Worth</span>
              <span className="text-lg font-bold text-white amount-font">{formatIDR(summary.realNetWorth)}</span>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <span className="text-xs text-[var(--text-muted)] block">Escrow Buffer</span>
              <span className="text-lg font-bold text-emerald-400 amount-font">{formatIDR(summary.escrowHealth)}</span>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <span className="text-xs text-[var(--text-muted)] block">KrisFlyer Miles</span>
              <span className="text-lg font-bold text-violet-400 amount-font">
                {summary.krisflyerMilesEarned.toLocaleString()} Miles
              </span>
            </div>
          </div>

          <button onClick={onComplete} className="btn-primary text-xs py-3 px-6 font-bold">
            Return to Executive Dashboard
          </button>
        </div>
      ) : (
        <div className="glass-panel p-6 space-y-6">
          {/* STEP 1: CC RECONCILIATION & EXCEL LOG */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <span className="badge badge-amber text-xs mb-2">Step 1 of 4</span>
                <h3 className="text-lg font-extrabold text-white">Reconcile BCA KrisFlyer CC & Import Weekly Excel Log</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Verify your current unbilled statement balance from myBCA or upload your weekly Excel spreadsheet log.
                </p>
              </div>

              {/* Excel Batch Upload Box */}
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-bold text-white">Weekly Excel Log (+/- Transactions)</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    Upload weekly transactions spreadsheet to process all income, spend & transfers automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={downloadExcelTemplate}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 border-emerald-500/30 text-emerald-300"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Template
                  </button>

                  <label className="btn-emerald text-xs py-1.5 px-3 flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Excel
                    <input type="file" accept=".xlsx, .xls, .csv" onChange={handleExcelUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {excelMsg && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs">
                  {excelMsg}
                </div>
              )}

              {/* Manual CC Balance Input */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-glass)] space-y-2">
                <label className="block text-xs font-semibold text-white">
                  Actual Outstanding KrisFlyer CC Debt (IDR)
                </label>
                <input
                  type="number"
                  value={ccBalanceInput}
                  onChange={(e) => setCcBalanceInput(e.target.value)}
                  className="glass-input text-base font-extrabold amount-font text-rose-400"
                />
                <span className="text-[10px] text-[var(--text-muted)] block">
                  Current ledger recorded balance: {formatIDR(accounts.find((a) => a.id === 'KrisFlyer_CC')?.balance || 0)}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: ESCROW HEALTH CHECK */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <span className="badge badge-amber text-xs mb-2">Step 2 of 4</span>
                <h3 className="text-lg font-extrabold text-white">Credit Card Escrow Safeguard Review</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Verifying that cash in Superbank covers outstanding KrisFlyer credit card debt in full.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
                  <span className="text-xs text-[var(--text-muted)] block">Superbank Cash Balance</span>
                  <span className="text-xl font-extrabold text-emerald-400 amount-font">
                    {formatIDR(accounts.find((a) => a.id === 'Superbank')?.balance || 0)}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30">
                  <span className="text-xs text-[var(--text-muted)] block">KrisFlyer CC Liability</span>
                  <span className="text-xl font-extrabold text-rose-400 amount-font">
                    - {formatIDR(accounts.find((a) => a.id === 'KrisFlyer_CC')?.balance || 0)}
                  </span>
                </div>
              </div>

              {summary.escrowStatus === 'deficit' ? (
                <div className="p-5 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400" />
                    <span className="text-sm font-bold text-rose-200">Escrow Deficit Detected!</span>
                  </div>
                  <p className="text-xs text-rose-300/80">
                    Your Superbank cash is lower than your credit card debt by {formatIDR(summary.escrowDeficitAmount)}.
                    Transfer funds from myBCA to Superbank now to stay 100% escrow protected.
                  </p>
                  <button
                    onClick={quickEscrowTransfer}
                    className="btn-emerald text-xs py-2 px-4 font-bold flex items-center gap-2"
                  >
                    Execute Transfer ({formatIDRCompact(summary.escrowDeficitAmount)})
                  </button>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-200">Escrow Fully Protected!</h4>
                    <p className="text-xs text-emerald-300/80 mt-0.5">
                      Superbank has a surplus buffer of {formatIDR(summary.escrowHealth)}. No rebalancing required.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: MARK-TO-MARKET INVESTMENTS */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <span className="badge badge-amber text-xs mb-2">Step 3 of 4</span>
                <h3 className="text-lg font-extrabold text-white">Investment Portfolios Mark-to-Market</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Update current valuations for Pluang and Bareksa to capture unrealized market gains or losses.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-glass)] space-y-2">
                  <label className="block text-xs font-semibold text-white">Pluang (Digital Assets / Crypto)</label>
                  <input
                    type="number"
                    value={pluangInput}
                    onChange={(e) => setPluangInput(e.target.value)}
                    className="glass-input text-base font-extrabold amount-font text-indigo-400"
                  />
                  <span className="text-[10px] text-[var(--text-muted)] block">
                    Recorded: {formatIDR(accounts.find((a) => a.id === 'Pluang')?.balance || 0)}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-glass)] space-y-2">
                  <label className="block text-xs font-semibold text-white">Bareksa (Mutual Funds & Bonds)</label>
                  <input
                    type="number"
                    value={bareksaInput}
                    onChange={(e) => setBareksaInput(e.target.value)}
                    className="glass-input text-base font-extrabold amount-font text-indigo-400"
                  />
                  <span className="text-[10px] text-[var(--text-muted)] block">
                    Recorded: {formatIDR(accounts.find((a) => a.id === 'Bareksa')?.balance || 0)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: SPEND PACING & MILES REVIEW */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <span className="badge badge-amber text-xs mb-2">Step 4 of 4</span>
                <h3 className="text-lg font-extrabold text-white">KrisFlyer Spend Pacing & Miles Audit</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Review monthly spend trajectory toward the 5,000,000 IDR rewards threshold.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-violet-950/30 border border-violet-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs text-violet-300 font-semibold block">Total Eligible Spend This Month</span>
                  <div className="text-2xl font-extrabold text-white amount-font">
                    {formatIDR(summary.krisflyerSpendMonth)}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-violet-300 font-semibold block">Miles Earned</span>
                  <div className="text-2xl font-extrabold text-violet-400 amount-font">
                    {summary.krisflyerMilesEarned.toLocaleString()} Miles
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Weekly Audit Notes</label>
                <input
                  type="text"
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  className="glass-input text-xs"
                />
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border-glass)]">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="button"
              onClick={handleNextStep}
              className="btn-primary text-xs py-2.5 px-6 font-bold flex items-center gap-2"
            >
              {currentStep === 4 ? 'Complete Sunday Audit' : 'Next Step'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
