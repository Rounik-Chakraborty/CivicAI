import React, { useState } from 'react';
import { 
  ComplaintAnalyzeResponse, 
  ComplaintAnalyzeRequest 
} from '../types';
import { PriorityBadge } from '../components/PriorityBadge';
import { SeverityGauge } from '../components/SeverityGauge';
import { SimilarCard } from '../components/SimilarCard';
import { 
  Building2, 
  Clock, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2, 
  Layers, 
  Send, 
  FileText, 
  MapPin, 
  Users, 
  Calendar,
  AlertOctagon,
  TrendingUp,
  Share2
} from 'lucide-react';
import { CivicApi } from '../services/api';

interface AnalysisResultPageProps {
  analysis: ComplaintAnalyzeResponse;
  originalInput: ComplaintAnalyzeRequest;
  onBack: () => void;
  onNavigate: (tab: string) => void;
}

export const AnalysisResultPage: React.FC<AnalysisResultPageProps> = ({
  analysis,
  originalInput,
  onBack,
  onNavigate,
}) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [registeredId, setRegisteredId] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const handleRegister = async () => {
    setIsRegistering(true);
    try {
      const res = await CivicApi.submitComplaint({
        ...originalInput,
        citizen_name: 'Citizen Submission'
      });
      setRegisteredId(res.complaint.complaint_id);
      setRegisterSuccess(true);
    } catch (err: any) {
      alert('Failed to register complaint: ' + err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const isHighOrCritical = analysis.priority === 'Critical' || analysis.priority === 'High';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in px-4 pb-12">
      
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaint Form</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono">
            Analysis Timestamp: {new Date().toLocaleTimeString()}
          </span>
          <div className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>AI Triage Complete</span>
          </div>
        </div>
      </div>

      {/* Critical/High Alert Banner (if applicable) */}
      {isHighOrCritical && (
        <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 flex items-start sm:items-center justify-between gap-4 shadow-lg shadow-red-950/30">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0">
              <AlertOctagon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-red-200">
                High Urgency Triage Escalation Active
              </h4>
              <p className="text-xs text-red-300/80 mt-0.5">
                This grievance has been flagged with accelerated dispatch protocols due to high severity index and safety factors.
              </p>
            </div>
          </div>
          <PriorityBadge priority={analysis.priority} size="lg" />
        </div>
      )}

      {/* Main Grid: Core Classification & Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Predictions & Rationale */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Original Input Summary */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Submitted Complaint Text
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {originalInput.district || 'Zone'}, {originalInput.state || 'State'}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 font-sans">
              "{originalInput.complaint_text}"
            </p>
          </div>

          {/* Card: Primary AI Predictions Grid */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> AI Classification & Department Routing
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Category & Subcategory */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Category
                  </span>
                  <span className="text-xs font-mono font-bold text-blue-400">
                    {Math.round(analysis.category_confidence * 100)}% Conf
                  </span>
                </div>
                <p className="text-base font-black text-white">
                  {analysis.category}
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Subtype:</span>
                  <span className="font-bold text-cyan-400">{analysis.subcategory}</span>
                </div>
              </div>

              {/* Priority Tier */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Priority Level
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {Math.round(analysis.priority_confidence * 100)}% Conf
                  </span>
                </div>
                <div className="pt-1">
                  <PriorityBadge priority={analysis.priority} size="md" showConfidence={analysis.priority_confidence} />
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Triage Tier:</span>
                  <span className="font-bold text-slate-200">
                    {analysis.priority === 'Critical' ? 'Immediate (<24h)' : analysis.priority === 'High' ? 'Priority Queue' : 'Standard Queue'}
                  </span>
                </div>
              </div>

              {/* Responsible Department */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" /> Assigned Department
                </span>
                <p className="text-base font-black text-white">
                  {analysis.department}
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Jurisdiction:</span>
                  <span className="font-bold text-slate-300">Municipal Service Authority</span>
                </div>
              </div>

              {/* Estimated Resolution Time */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Estimated Resolution
                </span>
                <p className="text-base font-black text-amber-400">
                  {analysis.resolution_range}
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Target SLA:</span>
                  <span className="font-bold text-slate-300">~{analysis.estimated_resolution_days} business days</span>
                </div>
              </div>

            </div>

            {/* Explainable AI Rationale */}
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-900/40 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Explainable AI Decision Rationale
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {analysis.explanation}
              </p>
            </div>

          </div>

        </div>

        {/* Right 1 Col: Severity Gauge & Registration Action */}
        <div className="space-y-6">
          
          {/* Severity Score Card */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Multi-Factor Severity Score
            </h4>
            
            <SeverityGauge score={analysis.severity_score} size={180} />

            <div className="pt-4 border-t border-slate-800/80 text-left space-y-2 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Safety Risk Multiplier:</span>
                <strong className={originalInput.has_safety_risk ? 'text-red-400' : 'text-slate-300'}>
                  {originalInput.has_safety_risk ? '+0.8 (Active)' : '0.0 (None)'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Service Outage Impact:</span>
                <strong className={originalInput.has_service_outage ? 'text-amber-400' : 'text-slate-300'}>
                  {originalInput.has_service_outage ? '+0.6 (Active)' : '0.0 (None)'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Impact Population:</span>
                <strong className="text-slate-300">
                  ~{(originalInput.affected_people_estimate || 50).toLocaleString()} residents
                </strong>
              </div>
            </div>
          </div>

          {/* Registration Box */}
          <div className="glass-panel p-6 rounded-2xl border border-blue-500/30 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Register Official Grievance
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Confirm and log this AI-classified complaint into the municipal grievance registry for automated tracking.
            </p>

            {registerSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-emerald-300">
                  Complaint Successfully Registered!
                </p>
                <p className="font-mono text-xs text-cyan-300 font-black">
                  ID: {registeredId}
                </p>
                <button
                  onClick={() => onNavigate('explorer')}
                  className="mt-2 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all"
                >
                  View in Complaint Explorer
                </button>
              </div>
            ) : (
              <button
                onClick={handleRegister}
                disabled={isRegistering}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isRegistering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Registering into Registry...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Confirm & Register Grievance</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={onBack}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition-all"
            >
              Analyze Another Complaint
            </button>
          </div>

        </div>

      </div>

      {/* Semantic Similarity Search Results Section */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <h3 className="font-display font-bold text-xl text-white">
                Top 5 Similar Historical Complaints
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Retrieved via semantic cosine similarity from the 30,000 historical civic grievance repository.
            </p>
          </div>

          <span className="text-xs font-mono text-purple-300 bg-purple-950/60 px-3 py-1 rounded-full border border-purple-800/60 self-start sm:self-auto">
            Dense Vector Cosine Match
          </span>
        </div>

        {analysis.similar_complaints && analysis.similar_complaints.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {analysis.similar_complaints.map((item, idx) => (
              <SimilarCard key={item.complaint_id + idx} item={item} rank={idx + 1} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 text-xs">
            No historical records matched above the similarity threshold.
          </div>
        )}
      </div>

    </div>
  );
};
