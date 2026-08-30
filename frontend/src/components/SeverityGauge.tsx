import React from 'react';
import { AlertTriangle, ShieldCheck, Flame, Zap } from 'lucide-react';

interface SeverityGaugeProps {
  score: number; // 1.0 to 10.0
  size?: number;
}

export const SeverityGauge: React.FC<SeverityGaugeProps> = ({ score, size = 160 }) => {
  const normalizedScore = Math.max(1.0, Math.min(10.0, score));
  const percentage = ((normalizedScore - 1.0) / 9.0) * 100;
  
  // Calculate SVG arc parameters
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = Math.PI * radius; // Half circle arc
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  // Determine color theme based on score
  const getScoreTheme = (val: number) => {
    if (val >= 8.0) {
      return {
        label: 'Critical Hazard',
        textColor: 'text-red-400',
        strokeColor: '#EF4444',
        glowClass: 'glow-crimson',
        bgClass: 'bg-red-500/10 border-red-500/30 text-red-300',
        icon: Flame
      };
    }
    if (val >= 6.0) {
      return {
        label: 'High Severity',
        textColor: 'text-amber-400',
        strokeColor: '#F59E0B',
        glowClass: 'glow-amber',
        bgClass: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
        icon: AlertTriangle
      };
    }
    if (val >= 4.0) {
      return {
        label: 'Moderate Impact',
        textColor: 'text-blue-400',
        strokeColor: '#3B82F6',
        glowClass: 'glow-blue',
        bgClass: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
        icon: Zap
      };
    }
    return {
      label: 'Low Severity',
      textColor: 'text-emerald-400',
      strokeColor: '#10B981',
      glowClass: 'glow-emerald',
      bgClass: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
      icon: ShieldCheck
    };
  };

  const theme = getScoreTheme(normalizedScore);
  const Icon = theme.icon;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size * 0.75 }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-180"
          style={{ overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="40%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={0}
            strokeLinecap="round"
          />

          {/* Value arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="url(#gaugeGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
          />
        </svg>

        {/* Center Numerical Value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center top-6">
          <div className="flex items-baseline gap-0.5">
            <span className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
              {normalizedScore.toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-400">/10</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
            Severity Index
          </span>
        </div>
      </div>

      {/* Status Pill */}
      <div className={`mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${theme.bgClass}`}>
        <Icon className="w-3.5 h-3.5" />
        <span>{theme.label}</span>
      </div>
    </div>
  );
};
