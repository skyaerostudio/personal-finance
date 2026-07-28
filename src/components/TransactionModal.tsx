import React, { useState, useEffect } from 'react';
import { X, CreditCard, ArrowRightLeft, ShieldCheck, PlusCircle } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { AccountId, TransactionType } from '../types/finance';
import { formatIDR } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: string;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'expense'
}) => {
  const { accounts, addTransaction, summary } = useFinance();

  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<TransactionType>(defaultType as TransactionType);
  const [sourceAccount, setSourceAccount] = useState<string>('KrisFlyer_CC');
  const [destAccount, setDestAccount] = useState<string>('Dining & Entertainment');
  const [amount, setAmount] = useState<string>('');
  const [isCCSpend, setIsCCSpend] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (defaultType) {
      setType(defaultType as TransactionType);
      if (defaultType === 'transfer') {
        setSourceAccount('myBCA');
        setDestAccount('Superbank');
        setIsCCSpend(false);
      } else if (defaultType === 'cc_settlement') {
        setSourceAccount('Superbank');
        setDestAccount('KrisFlyer_CC');
        setIsCCSpend(false);
        if (summary.ccDebt > 0) setAmount(summary.ccDebt.toString());
      }
    }
  }, [defaultType, summary.ccDebt]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'transfer') {
      setSourceAccount('myBCA');
      setDestAccount('Superbank');
      setIsCCSpend(false);
    } else if (newType === 'cc_settlement') {
      setSourceAccount('Superbank');
      setDestAccount('KrisFlyer_CC');
      setIsCCSpend(false);
    } else if (newType === 'expense') {
      setSourceAccount('KrisFlyer_CC');
      setDestAccount('Dining & Groceries');
      setIsCCSpend(true);
    } else if (newType === 'income') {
      setSourceAccount('Salary External');
      setDestAccount('myBCA');
      setIsCCSpend(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }

    await addTransaction({
      date,
      type,
      sourceAccount,
      destAccount,
      amount: numericAmount,
      isCCSpend: type === 'expense' && (isCCSpend || sourceAccount === 'KrisFlyer_CC'),
      notes
    });

    // Reset and close
    setAmount('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-lg p-6 bg-[#0f1422] border-[var(--border-glass-bright)] shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-glass)]">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <PlusCircle className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Log Rapid Transaction</h3>
              <p className="text-xs text-[var(--text-muted)]">Double-entry ZBB ledger entry</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[var(--text-muted)] hover:text-white hover:bg-white/10 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1-Tap Action Shortcuts */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              type === 'expense'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                : 'bg-white/5 text-[var(--text-muted)] hover:bg-white/10'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            CC Spend
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('transfer')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              type === 'transfer'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white/5 text-[var(--text-muted)] hover:bg-white/10'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Transfer
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('cc_settlement')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              type === 'cc_settlement'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-white/5 text-[var(--text-muted)] hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Pay CC Bill
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="glass-input text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Amount (IDR)</label>
              <input
                type="number"
                placeholder="e.g. 250000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="glass-input amount-font text-sm font-bold text-white"
                required
                min="1"
              />
              {amount && !isNaN(parseFloat(amount)) && (
                <span className="text-[10px] text-emerald-400 font-mono mt-1 block">
                  = {formatIDR(parseFloat(amount))}
                </span>
              )}
            </div>
          </div>

          {/* Accounts Dropdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Source Account</label>
              <select
                value={sourceAccount}
                onChange={(e) => setSourceAccount(e.target.value as AccountId)}
                className="glass-input text-xs"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id} className="bg-[#121826] text-white">
                    {acc.name} ({formatIDR(acc.balance)})
                  </option>
                ))}
                <option value="Salary External" className="bg-[#121826] text-white">
                  Salary / External Income
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Destination / Category
              </label>
              {type === 'transfer' || type === 'cc_settlement' ? (
                <select
                  value={destAccount}
                  onChange={(e) => setDestAccount(e.target.value)}
                  className="glass-input text-xs"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-[#121826] text-white">
                      {acc.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Dining, Utilities, Shopping"
                  value={destAccount}
                  onChange={(e) => setDestAccount(e.target.value)}
                  className="glass-input text-xs"
                  required
                />
              )}
            </div>
          </div>

          {/* KrisFlyer CC Toggle */}
          {type === 'expense' && (
            <div className="p-3 rounded-xl bg-violet-950/30 border border-violet-500/30 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-violet-200 block">Is KrisFlyer CC Spend?</span>
                <span className="text-[10px] text-[var(--text-muted)]">Counts toward 5M target (13,500 IDR = 1 Mile)</span>
              </div>
              <input
                type="checkbox"
                checked={isCCSpend}
                onChange={(e) => setIsCCSpend(e.target.checked)}
                className="w-5 h-5 accent-violet-600 rounded cursor-pointer"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Notes / Merchant</label>
            <input
              type="text"
              placeholder="e.g. Lunch with team or Supermarket"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass-input text-xs"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-glass)]">
            <button type="button" onClick={onClose} className="btn-secondary text-xs py-2 px-4">
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2 px-5 font-bold">
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
