import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  CalendarCheck,
  FileSpreadsheet,
  RotateCcw,
  Plane,
  Lock,
  Plus,
  Coins,
  Sparkles
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { checkPaydayWindow } from '../utils/dateUtils';

interface NavbarProps {
  activeTab: 'dashboard' | 'accounts' | 'audit';
  setActiveTab: (tab: 'dashboard' | 'accounts' | 'audit') => void;
  onOpenTransactionModal: () => void;
  onOpenExcelModal: () => void;
  onLockApp: () => void;
  onOpenPaydayWizard?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenTransactionModal,
  onOpenExcelModal,
  onLockApp,
  onOpenPaydayWizard
}) => {
  const { resetToDefaultData } = useFinance();
  const paydayInfo = checkPaydayWindow();

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'accounts' as const, label: 'Account Manager', icon: Wallet },
    { id: 'audit' as const, label: 'Sunday Audit', icon: CalendarCheck },
  ];

  return (
    <>
      {paydayInfo.isPaydayWindow && onOpenPaydayWizard && (
        <div className="bg-gradient-to-r from-indigo-900/90 via-indigo-800/90 to-purple-900/90 border-b border-indigo-500/40 text-white text-xs px-4 py-2 font-medium flex items-center justify-between gap-3 shadow-md animate-fadeIn">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-300 animate-bounce" />
              <span>💰 Payday Detected! Ready to disburse your salary using your allocation rules?</span>
            </div>
            <button
              onClick={onOpenPaydayWizard}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3 py-1 rounded-md text-[11px] shadow transition-all duration-150 shrink-0 flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>Disburse Salary</span>
            </button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* ZONE 1: Brand & Integrated System Status */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-3 group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600/30 group-hover:border-indigo-500/50 transition-all duration-200">
                <Plane className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-100 tracking-tight">WealthHub</span>
                  <span className="text-[10px] uppercase font-mono font-medium px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/50">
                    ZBB Escrow
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSupabaseConfigured ? 'bg-emerald-400 shadow-sm shadow-emerald-500/50' : 'bg-amber-400/80'
                    }`}
                  />
                  <span>{isSupabaseConfigured ? 'Cloud Sync' : 'Local Storage'}</span>
                </div>
              </div>
            </button>
          </div>

          {/* ZONE 2: Segmented Navigation Rail */}
          <nav className="hidden md:flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800/80">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700/60'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* ZONE 3: Tiered Action Group */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Secondary Action: Excel Import/Export */}
            <button
              onClick={onOpenExcelModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all duration-200"
              title="Import or Export Excel / CSV Log"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Excel Log</span>
            </button>

            {/* Primary Action CTA: Log Spend */}
            <button
              onClick={onOpenTransactionModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all duration-200 active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Log Spend</span>
            </button>

            {/* Divider */}
            <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

            {/* Ghost Utilities Group */}
            <div className="flex items-center gap-0.5">
              <button
                onClick={onLockApp}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-md transition-colors"
                title="Lock Dashboard"
              >
                <Lock className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (confirm('Reset accounts and ledger back to initial demo state?')) {
                    resetToDefaultData();
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
                title="Reset Demo Data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Rail */}
      <div className="md:hidden border-t border-slate-800/60 bg-slate-950/95 px-3 py-2 flex items-center justify-around text-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg ${
                isActive ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
    </>
  );
};

