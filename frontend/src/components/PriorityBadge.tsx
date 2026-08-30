import React from 'react';
import { AlertCircle, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface PriorityBadgeProps {
  priority: 'Low' | 'Medium' | 'High' | 'Critical' | string;
  size?: 'sm' | 'md' | 'lg';
  showConfidence?: number;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'md',
  showConfidence,
}) => {
  const p = priority ? priority.toUpperCase() : 'MEDIUM';

  const configs: Record<string, {
    bg: string;
    text: string;
    border: string;
    glow: string;
    icon: React.ElementType;
    pulse: boolean;
  }> = {
    CRITICAL: {
      bg: 'bg-red-500/20',
      text: 'text-red-300',
      border: 'border-red-500/50',
      glow: 'shadow-lg shadow-red-500/25',
      icon: ShieldAlert,
      pulse: true,
    },
    HIGH: {
      bg: 'bg-amber-500/20',
      text: 'text-amber-300',
      border: 'border-amber-500/50',
      glow: 'shadow-md shadow-amber-500/20',
      icon: AlertTriangle,
      pulse: false,
    },
    MEDIUM: {
      bg: 'bg-blue-500/20',
      text: 'text-blue-300',
      border: 'border-blue-500/40',
      glow: '',
      icon: AlertCircle,
      pulse: false,
    },
    LOW: {
      bg: 'bg-emerald-500/20',
      text: 'text-emerald-300',
      border: 'border-emerald-500/40',
      glow: '',
      icon: CheckCircle2,
      pulse: false,
    },
  };

  const config = configs[p] || configs.MEDIUM;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2 font-black',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-bold tracking-wide uppercase rounded-full border ${config.bg} ${config.text} ${config.border} ${config.glow} ${sizeClasses} ${
        config.pulse ? 'animate-pulse' : ''
      }`}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{p}</span>
      {showConfidence !== undefined && (
        <span className="opacity-80 font-mono text-[10px] lowercase">
          ({Math.round(showConfidence * 100)}%)
        </span>
      )}
    </span>
  );
};
