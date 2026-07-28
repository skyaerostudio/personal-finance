import React, { useState, useEffect } from 'react';
import { Wallet, TrendingUp, ShieldCheck, CreditCard, Building2, Save, Sparkles, RefreshCw } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { AccountId } from '../types/finance';
import { formatIDR } from '../utils/formatters';

interface AccountManagerProps {
  selectedAccountId?: AccountId | null;
  onCloseSelect?: () => void;
}

export const AccountManager: React.FC<AccountManagerProps> = ({ selectedAccountId }) => {
  const { accounts, updateAccountBalance, summary } = useFinance();

  const [balances, setBalances] = useState<{ [key in AccountId]: string }>({
    myBCA: '0',
    Superbank: '0',
    Livin: '0',
    Pluang: '0',
    Bareksa: '0',
    KrisFlyer_CC: '0'
  });

  const [activeAccount, setActiveAccount] = useState<AccountId>('myBCA');
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    const initialBalances: any = {};
    accounts.forEach((a) => {
      initialBalances[a.id] = a.balance.toString();
    });
    setBalances(initialBalances);
    if (selectedAccountId) {
      setActiveAccount(selectedAccountId);
    }
  }, [accounts, selectedAccountId]);

  const handleSave = async (accountId: AccountId) => {
    const val = parseFloat(balances[accountId].replace(/[^0-9.]/g, ''));
    if (isNaN(val) || val < 0) return;

    await updateAccountBalance(accountId, val);
    setSuccessMsg(`Updated ${accountId} balance to ${formatIDR(val)}`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 bg-gradient-to-r from-[#121829] via-[#0f1422] to-[#171d33]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-indigo-400" />
              </div>
              <h2 className="text-xl font-extrabold text-white">Account & Portfolio Manager</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Adjust liquid balances or run weekly mark-to-market updates for investment assets
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-muted)]">Live Net Worth:</span>
            <span className="text-lg font-extrabold text-white amount-font">{formatIDR(summary.realNetWorth)}</span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => {
          const isCC = account.id === 'KrisFlyer_CC';
          const isInvestment = account.category === 'Investment';
          const isSelected = activeAccount === account.id;

          return (
            <div
              key={account.id}
              onClick={() => setActiveAccount(account.id)}
              className={`glass-panel p-5 space-y-4 transition cursor-pointer border-2 ${
                isSelected ? 'border-indigo-500/80 bg-indigo-950/10' : 'border-transparent hover:border-[var(--border-glass-bright)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isCC ? (
                    <CreditCard className="w-5 h-5 text-rose-400" />
                  ) : isInvestment ? (
                    <TrendingUp className="w-5 h-5 text-indigo-400" />
                  ) : (
                    <Building2 className="w-5 h-5 text-emerald-400" />
                  )}
                  <div>
                    <h3 className="font-extrabold text-sm text-white">{account.name}</h3>
                    <span className="text-[10px] text-[var(--text-muted)]">{account.id}</span>
                  </div>
                </div>

                <span
                  className={`badge text-[10px] ${
                    isCC ? 'badge-rose' : isInvestment ? 'badge-indigo' : 'badge-emerald'
                  }`}
                >
                  {account.category}
                </span>
              </div>

              <p className="text-xs text-[var(--text-muted)] line-clamp-2">{account.roleDescription}</p>

              {/* Balance Editor Form */}
              <div className="space-y-2 pt-3 border-t border-[var(--border-glass)]">
                <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                  {isInvestment ? 'Mark-to-Market Valuation (IDR)' : 'Current Balance (IDR)'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={balances[account.id] || ''}
                    onChange={(e) => setBalances({ ...balances, [account.id]: e.target.value })}
                    className="glass-input text-xs font-bold font-mono text-white"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSave(account.id);
                    }}
                    className="btn-primary text-xs py-1.5 px-3 shrink-0 flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono block">
                  Current: {isCC ? `- ${formatIDR(account.balance)}` : formatIDR(account.balance)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
