import React, { useState } from 'react';
import { PieChart, ArrowUpRight, ArrowDownLeft, CheckCircle2, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatIDR, formatIDRCompact } from '../utils/formatters';
import { AccountId } from '../types/finance';

const COLOR_MAP: { [key in AccountId]?: string } = {
  myBCA: '#f59e0b',     // Amber
  Superbank: '#10b981', // Emerald
  Livin: '#06b6d4',     // Cyan
  Bareksa: '#6366f1',   // Indigo
  Pluang: '#8b5cf6'     // Violet
};

export const AssetAllocationChart: React.FC = () => {
  const { summary, addTransaction } = useFinance();
  const { totalGrossAssets, assetAllocations } = summary;
  const [hoveredId, setHoveredId] = useState<AccountId | null>(null);

  // Calculate SVG Pie Chart Slices
  let cumulativeAngle = 0;
  const slices = assetAllocations.map((item) => {
    const angle = totalGrossAssets > 0 ? (item.balance / totalGrossAssets) * 360 : 0;
    const startAngle = cumulativeAngle;
    cumulativeAngle += angle;
    const endAngle = cumulativeAngle;

    // Convert angles to SVG arc coordinates (center at 100, 100, radius 80)
    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((endAngle - 90) * Math.PI) / 180;

    const x1 = 100 + 75 * Math.cos(startRad);
    const y1 = 100 + 75 * Math.sin(startRad);
    const x2 = 100 + 75 * Math.cos(endRad);
    const y2 = 100 + 75 * Math.sin(endRad);

    const largeArcFlag = angle > 180 ? 1 : 0;
    const pathData =
      angle >= 359.9
        ? `M 100 25 A 75 75 0 1 1 99.99 25 Z`
        : `M 100 100 L ${x1} ${y1} A 75 75 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    return {
      ...item,
      color: COLOR_MAP[item.id] || '#64748b',
      pathData,
      startAngle,
      endAngle
    };
  });

  const overallocatedAcc = assetAllocations.find((a) => a.status === 'overallocated');
  const underallocatedAcc = assetAllocations.find((a) => a.status === 'underallocated');

  const handleExecuteSuggestedRebalance = async () => {
    if (!overallocatedAcc || !underallocatedAcc) return;
    const transferAmount = Math.min(
      Math.abs(overallocatedAcc.rebalanceDelta),
      underallocatedAcc.rebalanceDelta
    );
    if (transferAmount <= 0) return;

    await addTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'transfer',
      sourceAccount: overallocatedAcc.id,
      destAccount: underallocatedAcc.id,
      amount: transferAmount,
      isCCSpend: false,
      notes: `Suggested Target Asset Rebalance (${overallocatedAcc.name} → ${underallocatedAcc.name})`
    });
  };

  return (
    <div className="glass-panel p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-glass)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
            <PieChart className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">Target Asset Allocation Spread</h3>
            <p className="text-xs text-[var(--text-muted)]">BRD 3.5 Engine: Prevents idle cash drag and optimizes compounding</p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider block">Total Gross Assets</span>
          <span className="text-base font-extrabold text-white amount-font">{formatIDR(totalGrossAssets)}</span>
        </div>
      </div>

      {/* Main Content Grid (SVG Donut Chart + Table) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG Donut Chart (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 relative">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90 drop-shadow-xl">
              {slices.map((slice) => {
                const isHovered = hoveredId === slice.id;
                return (
                  <path
                    key={slice.id}
                    d={slice.pathData}
                    fill={slice.color}
                    opacity={hoveredId ? (isHovered ? 1 : 0.4) : 0.85}
                    className="transition-all duration-300 cursor-pointer hover:opacity-100"
                    onMouseEnter={() => setHoveredId(slice.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                      transformOrigin: '100px 100px'
                    }}
                  />
                );
              })}
              {/* Inner cutout for Donut Effect */}
              <circle cx="100" cy="100" r="48" fill="#0c101b" />
            </svg>

            {/* Donut Center Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-2">
              <span className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">
                {hoveredId ? assetAllocations.find((a) => a.id === hoveredId)?.name : 'Gross Assets'}
              </span>
              <span className="text-sm font-extrabold text-white amount-font mt-0.5">
                {hoveredId
                  ? formatIDRCompact(assetAllocations.find((a) => a.id === hoveredId)?.balance || 0)
                  : formatIDRCompact(totalGrossAssets)}
              </span>
              <span className="text-[10px] font-mono text-indigo-400 font-bold">
                {hoveredId
                  ? `${(assetAllocations.find((a) => a.id === hoveredId)?.currentPercent || 0).toFixed(1)}% Share`
                  : '100% Spread'}
              </span>
            </div>
          </div>

          {/* Color Legend Pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {slices.map((s) => (
              <button
                key={s.id}
                onMouseEnter={() => setHoveredId(s.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                  hoveredId === s.id ? 'bg-white/10 border-white/30 text-white' : 'bg-white/[0.02] border-white/5 text-[var(--text-muted)]'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                <span>{s.name}</span>
                <span className="font-mono text-[10px] text-white">({s.currentPercent.toFixed(1)}%)</span>
              </button>
            ))}
          </div>
        </div>

        {/* Allocation Status Table (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-glass)] text-[var(--text-dim)] uppercase text-[10px]">
                  <th className="pb-2">Account</th>
                  <th className="pb-2 text-right">Balance</th>
                  <th className="pb-2 text-center">Current %</th>
                  <th className="pb-2 text-center">Target %</th>
                  <th className="pb-2 text-center">Variance</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-glass)]">
                {assetAllocations.map((item) => {
                  return (
                    <tr
                      key={item.id}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`hover:bg-white/[0.02] transition ${
                        hoveredId === item.id ? 'bg-white/[0.04]' : ''
                      }`}
                    >
                      <td className="py-2.5 font-bold text-white flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: COLOR_MAP[item.id] || '#94a3b8' }}
                        ></span>
                        {item.name}
                      </td>
                      <td className="py-2.5 text-right font-mono text-white amount-font">
                        {formatIDRCompact(item.balance)}
                      </td>
                      <td className="py-2.5 text-center font-mono font-semibold text-white">
                        {item.currentPercent.toFixed(1)}%
                      </td>
                      <td className="py-2.5 text-center font-mono text-[var(--text-muted)]">
                        {item.targetPercent}%
                        <span className="text-[9px] text-[var(--text-dim)] block">
                          ({item.targetRangeMin}–{item.targetRangeMax}%)
                        </span>
                      </td>
                      <td className="py-2.5 text-center font-mono font-bold">
                        <span
                          className={
                            item.variancePercent > 3
                              ? 'text-amber-400'
                              : item.variancePercent < -3
                              ? 'text-indigo-400'
                              : 'text-emerald-400'
                          }
                        >
                          {item.variancePercent > 0 ? `+${item.variancePercent.toFixed(1)}%` : `${item.variancePercent.toFixed(1)}%`}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        {item.status === 'balanced' && (
                          <span className="badge badge-emerald text-[9px]">Balanced</span>
                        )}
                        {item.status === 'overallocated' && (
                          <span className="badge badge-amber text-[9px]">Overallocated</span>
                        )}
                        {item.status === 'underallocated' && (
                          <span className="badge badge-indigo text-[9px]">Underallocated</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Dynamic Rebalancing Suggestion Prompt */}
          {overallocatedAcc && underallocatedAcc && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/30 via-[#161220] to-indigo-950/30 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-amber-200 block">
                    Rebalancing Suggestion
                  </span>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {overallocatedAcc.name} is overallocated by {overallocatedAcc.variancePercent.toFixed(1)}% ({formatIDRCompact(Math.abs(overallocatedAcc.rebalanceDelta))}), while {underallocatedAcc.name} is underallocated by {Math.abs(underallocatedAcc.variancePercent).toFixed(1)}%.
                  </p>
                </div>
              </div>

              <button
                onClick={handleExecuteSuggestedRebalance}
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 shrink-0 border-amber-500/30 text-amber-300 hover:bg-amber-500/10"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Rebalance {formatIDRCompact(Math.min(Math.abs(overallocatedAcc.rebalanceDelta), underallocatedAcc.rebalanceDelta))}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
