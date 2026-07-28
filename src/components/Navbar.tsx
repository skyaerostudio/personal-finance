import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  CalendarCheck,
  FileSpreadsheet,
  Database,
  RotateCcw,
  Plane,
  Lock
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { isSupabaseConfigured } from '../lib/supabaseClient';

interface NavbarProps {
  activeTab: 'dashboard' | 'accounts' | 'audit';
  setActiveTab: (tab: 'dashboard' | 'accounts' | 'audit') => void;
  onOpenTransactionModal: () => void;
  onOpenExcelModal: () => void;
  onLockApp: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenTransactionModal,
  onOpenExcelModal,
  onLockApp
}) => {
  const { resetToDefaultData } = useFinance();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-[var(--border-glass)] bg-[#090d16]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">WealthHub</span>
                <span className="badge badge-indigo text-[10px]">ZBB + Escrow</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] hidden sm:block">KrisFlyer Rewards & Net Worth Control</p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#121826]/90 p-1.5 rounded-xl border border-[var(--border-glass)]">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('accounts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'accounts'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
              }`}
            >
              <Wallet className="w-4 h-4" />
              Account Manager
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'audit'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              Sunday Audit Mode
            </button>
          </nav>

          {/* Actions & Lock button */}
          <div className="flex items-center gap-2">
            <div
              className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isSupabaseConfigured
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
              title={isSupabaseConfigured ? 'Connected to Supabase PostgreSQL' : 'Operating in LocalStorage Mode'}
            >
              <Database className="w-3 h-3" />
              {isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage Mode'}
            </div>

            <button
              onClick={onOpenExcelModal}
              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
              title="Import or Export Excel / CSV Log"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Excel Log</span>
            </button>

            <button
              onClick={onOpenTransactionModal}
              className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5"
            >
              <span className="font-bold">+</span> Log Spend
            </button>

            <button
              onClick={onLockApp}
              className="p-2 text-[var(--text-muted)] hover:text-white hover:bg-white/10 rounded-lg transition"
              title="Lock Dashboard"
            >
              <Lock className="w-4 h-4 text-rose-400" />
            </button>

            <button
              onClick={() => {
                if (confirm('Reset accounts and ledger back to initial demo state?')) {
                  resetToDefaultData();
                }
              }}
              className="p-2 text-[var(--text-muted)] hover:text-white hover:bg-white/5 rounded-lg transition"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-t border-[var(--border-glass)] bg-[#0f1422]/95 px-3 py-2 flex items-center justify-around text-xs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg ${
            activeTab === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-[var(--text-muted)]'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('accounts')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg ${
            activeTab === 'accounts' ? 'text-indigo-400 font-bold' : 'text-[var(--text-muted)]'
          }`}
        >
          <Wallet className="w-4 h-4" />
          Accounts
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg ${
            activeTab === 'audit' ? 'text-indigo-400 font-bold' : 'text-[var(--text-muted)]'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          Sunday Audit
        </button>
      </div>
    </header>
  );
};
