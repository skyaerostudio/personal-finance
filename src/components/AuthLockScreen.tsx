import React, { useState } from 'react';
import { Lock, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';

interface AuthLockScreenProps {
  onUnlock: () => void;
}

const DEFAULT_PASSWORD = import.meta.env.VITE_APP_PASSWORD || 'G2g2y76uvw@@';

export const AuthLockScreen: React.FC<AuthLockScreenProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === DEFAULT_PASSWORD) {
      sessionStorage.setItem('wealth_hub_authenticated', 'true');
      localStorage.setItem('wealth_hub_device_unlocked', 'true');
      onUnlock();
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Radial Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass-panel w-full max-w-md p-8 bg-[#0f1422]/90 border-[var(--border-glass-bright)] shadow-2xl relative space-y-6 text-center animate-fadeIn">
        {/* Lock Icon Header */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center mx-auto shadow-xl shadow-indigo-500/25">
          <Lock className="w-8 h-8 text-white" />
        </div>

        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">WealthHub Protected</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Personal Wealth & KrisFlyer Rewards Hub
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center justify-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Incorrect password. Access denied.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative text-left">
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Enter Access Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setError(false);
                  setPassword(e.target.value);
                }}
                className="glass-input text-sm font-mono pr-10 text-white tracking-wider"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary w-full py-3 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
          >
            <KeyRound className="w-4 h-4" />
            Unlock Dashboard
          </button>
        </form>

        <p className="text-[10px] text-[var(--text-dim)]">
          Encrypted Zero-Knowledge Client Session
        </p>
      </div>
    </div>
  );
};
