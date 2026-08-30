import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral' | 'warning';
  accentColor?: 'blue' | 'cyan' | 'red' | 'emerald' | 'amber' | 'purple';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'neutral',
  accentColor = 'blue',
}) => {
  const accentStyles = {
    blue: { border: 'border-blue-500/30 hover:border-blue-500/60', iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    cyan: { border: 'border-cyan-500/30 hover:border-cyan-500/60', iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
    red: { border: 'border-red-500/30 hover:border-red-500/60', iconBg: 'bg-red-500/10 text-red-400 border-red-500/20' },
    emerald: { border: 'border-emerald-500/30 hover:border-emerald-500/60', iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    amber: { border: 'border-amber-500/30 hover:border-amber-500/60', iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    purple: { border: 'border-purple-500/30 hover:border-purple-500/60', iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  }[accentColor];

  const trendBadge = {
    positive: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    negative: 'bg-red-500/10 text-red-300 border-red-500/20',
    warning: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    neutral: 'bg-slate-800 text-slate-300 border-slate-700',
  }[trendType];

  return (
    <div className={`glass-panel-interactive p-5 rounded-2xl border ${accentStyles.border} relative overflow-hidden group`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            {title}
          </p>
          <h3 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
            {value}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${accentStyles.iconBg} group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${trendBadge}`}>
            {trend}
          </span>
          <span className="text-[10px] text-slate-400">Live Metric</span>
        </div>
      )}
    </div>
  );
};
