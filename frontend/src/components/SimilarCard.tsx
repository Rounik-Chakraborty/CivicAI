import React from 'react';
import { SimilarComplaintItem } from '../types';
import { PriorityBadge } from './PriorityBadge';
import { Clock, MapPin, Building2, CheckCircle2, AlertCircle } from 'lucide-react';

interface SimilarCardProps {
  item: SimilarComplaintItem;
  rank: number;
}

export const SimilarCard: React.FC<SimilarCardProps> = ({ item, rank }) => {
  const getMatchTheme = (score: number) => {
    if (score >= 80) return { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', text: 'High Match' };
    if (score >= 60) return { bg: 'bg-blue-500/20 text-blue-300 border-blue-500/40', text: 'Moderate Match' };
    return { bg: 'bg-slate-500/20 text-slate-300 border-slate-500/40', text: 'Related' };
  };

  const matchTheme = getMatchTheme(item.similarity_score);

  return (
    <div className="glass-panel-interactive p-4 rounded-xl relative overflow-hidden border border-slate-800 hover:border-blue-500/40">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
            #{rank}
          </span>
          <span className="font-mono text-xs text-blue-400 font-semibold">
            {item.complaint_id}
          </span>
          <span className="text-slate-500 text-xs">•</span>
          <span className="text-xs text-slate-300 font-medium truncate max-w-[150px]">
            {item.subcategory}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <PriorityBadge priority={item.priority} size="sm" />
          <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${matchTheme.bg}`}>
            {item.similarity_score}% Match
          </span>
        </div>
      </div>

      {/* Complaint Text */}
      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-3 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
        "{item.complaint_text}"
      </p>

      {/* Metadata Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-slate-300">
            <Building2 className="w-3 h-3 text-cyan-400" />
            {item.department}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            {item.district}, {item.state}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-amber-300">
            <Clock className="w-3 h-3 text-amber-400" />
            Resolved in {item.resolution_days} days
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
            {item.status === 'Resolved' ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            ) : (
              <AlertCircle className="w-3 h-3 text-amber-400" />
            )}
            {item.status}
          </span>
        </div>
      </div>
    </div>
  );
};
