import React from 'react';
import { X, Building2, MapPin, Users, Calendar, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ComplaintRecord } from '../types';
import { PriorityBadge } from './PriorityBadge';
import { SeverityGauge } from './SeverityGauge';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: ComplaintRecord | null;
}

export const ComplaintModal: React.FC<ModalProps> = ({ isOpen, onClose, complaint }) => {
  if (!isOpen || !complaint) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded border border-cyan-800/60">
              {complaint.complaint_id}
            </span>
            <PriorityBadge priority={complaint.priority} size="sm" />
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
              {complaint.status}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Main Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Citizen Grievance Description
            </h4>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 text-sm leading-relaxed">
              "{complaint.complaint_text}"
            </div>
          </div>

          {/* Classification & Routing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Classification
              </span>
              <p className="text-sm font-bold text-white">
                {complaint.category}
              </p>
              <p className="text-xs text-blue-400">
                Subtype: {complaint.subcategory}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-cyan-400" /> Responsible Department
              </span>
              <p className="text-sm font-bold text-white">
                {complaint.department}
              </p>
              <p className="text-xs text-slate-400">
                Estimated Resolution SLA: ~{complaint.resolution_days} days
              </p>
            </div>
          </div>

          {/* Metrics & Context */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Location</span>
              <p className="text-xs font-bold text-slate-200 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {complaint.district}
              </p>
              <span className="text-[10px] text-slate-400">{complaint.state} ({complaint.urban_rural})</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Impact Scale</span>
              <p className="text-xs font-bold text-slate-200 mt-1 flex items-center gap-1">
                <Users className="w-3 h-3 text-slate-400" />
                ~{complaint.affected_people_estimate.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-400">People affected</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Days Active</span>
              <p className="text-xs font-bold text-slate-200 mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {complaint.days_reported} days
              </p>
              <span className="text-[10px] text-slate-400">Reported duration</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Hazard Flags</span>
              <div className="flex flex-col gap-0.5 mt-1 text-[11px] font-semibold">
                <span className={complaint.has_safety_risk ? 'text-red-400' : 'text-slate-400'}>
                  {complaint.has_safety_risk ? '⚠️ Safety Risk' : '✓ No Safety Risk'}
                </span>
                <span className={complaint.has_service_outage ? 'text-amber-400' : 'text-slate-400'}>
                  {complaint.has_service_outage ? '⚡ Outage Active' : '✓ No Outage'}
                </span>
              </div>
            </div>
          </div>

          {/* Severity Score Indicator */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div>
              <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Calculated AI Severity Score
              </h5>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-factor risk score combining priority, duration, population scale, and hazard flags.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="font-display font-black text-2xl text-white">
                  {complaint.severity_score.toFixed(1)}
                </span>
                <span className="text-xs text-slate-400">/10</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-xs text-slate-400">
          <span>Data Source: <strong className="text-slate-300 font-mono">{complaint.data_source}</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );
};
