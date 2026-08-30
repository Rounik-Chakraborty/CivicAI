import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Sparkles, 
  BarChart3, 
  Search, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  Compass, 
  Zap, 
  Cpu, 
  Clock, 
  Building2,
  FileText
} from 'lucide-react';
import { PriorityBadge } from '../components/PriorityBadge';
import { SeverityGauge } from '../components/SeverityGauge';
import { CivicApi } from '../services/api';
import { ComplaintAnalyzeResponse } from '../types';

interface LandingPageProps {
  onNavigate: (tab: string, initialData?: any) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [quickInput, setQuickInput] = useState('');
  const [isQuickAnalyzing, setIsQuickAnalyzing] = useState(false);
  const [quickResult, setQuickResult] = useState<ComplaintAnalyzeResponse | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);

  const sampleComplaints = [
    {
      label: '⚡ Live Sparking Wire',
      text: 'High-voltage electric cable has snapped and is dangling near the school playground. Sparks are flying dangerously.'
    },
    {
      label: '💧 Contaminated Tap Water',
      text: 'Sewage water has mixed with the municipal drinking water supply. Brown smelly water coming from taps, several kids fell sick.'
    },
    {
      label: '🕳️ Deep Road Crater',
      text: 'Large 3-foot deep road cave-in and sinkhole at the busy intersection causing vehicle accidents and heavy traffic jam.'
    },
    {
      label: '🗑️ Garbage Overflow',
      text: 'Community waste bins have not been cleared for over two weeks. Rotting garbage is spilling onto the street.'
    }
  ];

  const handleQuickAnalyze = async (textToUse?: string) => {
    const text = textToUse || quickInput;
    if (!text || text.trim().length < 5) {
      setQuickError('Please enter a complaint description (min 5 characters).');
      return;
    }

    setIsQuickAnalyzing(true);
    setQuickError(null);
    try {
      const res = await CivicApi.analyzeComplaint({
        complaint_text: text,
        has_safety_risk: text.toLowerCase().includes('wire') || text.toLowerCase().includes('sinkhole') || text.toLowerCase().includes('sick'),
        has_service_outage: text.toLowerCase().includes('water') || text.toLowerCase().includes('electric'),
      });
      setQuickResult(res);
    } catch (err: any) {
      setQuickError(err.message || 'Failed to analyze complaint');
    } finally {
      setIsQuickAnalyzing(false);
    }
  };

  return (
    <div className="space-y-24 pb-12">
      
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        {/* Subtle glowing ambient lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-cyan-500/10 to-indigo-600/20 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10 px-4">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Next-Generation Civic Intelligence & Automated Triage</span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl text-white tracking-tight leading-[1.1]">
            Report Civic Issues. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300">
              Powered by Intelligent AI.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
            CivicAI helps analyze civic complaints, identify responsible departments, prioritize urgent issues, and provide intelligent resolution insights.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('submit')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-sm shadow-xl shadow-blue-500/25 hover:shadow-cyan-400/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
            >
              <span>Report an Issue</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('analytics')}
              className="px-6 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white font-bold text-sm transition-all flex items-center gap-2 shadow-lg"
            >
              <BarChart3 className="w-4 h-4 text-blue-400" />
              <span>View Dashboard</span>
            </button>

            <button
              onClick={() => onNavigate('explorer')}
              className="px-5 py-3.5 rounded-xl bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 text-slate-300 hover:text-white font-medium text-sm transition-all flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-slate-400" />
              <span>Explore Complaints</span>
            </button>
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-10 max-w-4xl mx-auto">
            <div className="glass-panel p-4 rounded-xl text-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-white">30,000</span>
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Complaints Corpus</p>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-cyan-400">16 / 57</span>
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Categories & Subtypes</p>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-blue-400">10</span>
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Civic Departments</p>
            </div>
            <div className="glass-panel p-4 rounded-xl text-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-emerald-400">&lt; 5ms</span>
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">AI Inference Speed</p>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Interactive Quick AI Sandbox */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-blue-500/30 relative overflow-hidden shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <h3 className="font-display font-bold text-xl text-white">
                  Interactive AI Grievance Sandbox
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Type any citizen complaint or choose a realistic preset below to test real ML models in real time.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {sampleComplaints.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuickInput(sample.text);
                    handleQuickAnalyze(sample.text);
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white border border-slate-700 transition-all active:scale-95"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="space-y-4">
            <div className="relative">
              <textarea
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Describe a municipal issue... (e.g. 'Street light near block C has been flickering and causing darkness for past 4 days')"
                rows={3}
                className="w-full rounded-2xl bg-slate-950/80 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-slate-100 placeholder-slate-500 text-sm p-4 outline-none transition-all resize-none"
              />
            </div>

            {quickError && (
              <p className="text-xs text-red-400 font-semibold">{quickError}</p>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {quickInput.length} characters
              </span>

              <button
                onClick={() => handleQuickAnalyze()}
                disabled={isQuickAnalyzing || !quickInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                {isQuickAnalyzing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing with ML Models...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5" />
                    <span>Run AI Triage</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Result Preview */}
          {quickResult && (
            <div className="mt-6 pt-6 border-t border-slate-800/80 animate-fade-in space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> AI Classification Output
                </span>

                <button
                  onClick={() => onNavigate('result', { analysis: quickResult, originalInput: { complaint_text: quickInput } })}
                  className="text-xs font-bold text-blue-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                >
                  <span>View Full Detailed Analysis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Predicted Category</span>
                  <p className="text-sm font-bold text-white mt-0.5">{quickResult.category}</p>
                  <p className="text-[11px] text-cyan-400 font-mono mt-0.5">{quickResult.subcategory}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Assigned Priority</span>
                  <div className="mt-1">
                    <PriorityBadge priority={quickResult.priority} size="sm" showConfidence={quickResult.priority_confidence} />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Recommended Dept</span>
                  <p className="text-sm font-bold text-white mt-0.5 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-cyan-400" />
                    {quickResult.department}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Est. Resolution Time</span>
                  <p className="text-sm font-bold text-amber-400 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" />
                    {quickResult.resolution_range}
                  </p>
                </div>
              </div>

              {/* AI Explanation Banner */}
              <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-800/40 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p>{quickResult.explanation}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Core AI Architecture Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-blue-400" />
            <span>End-to-End Civic AI Pipeline</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-white">
            Transforming Municipal Operations with Machine Learning
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Eliminate bureaucratic delays and routing mistakes with automated multi-task natural language processing and semantic search.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="glass-panel-interactive p-6 rounded-2xl border border-slate-800 hover:border-blue-500/40 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Hierarchical Classification
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly categorizes natural language text across 16 major civic domains and 57 granular subtypes with calibrated probability scores.
            </p>
            <div className="text-[11px] font-mono text-blue-400">
              TF-IDF + Calibrated Logistic Regression
            </div>
          </div>

          {/* Card 2 */}
          <div className="glass-panel-interactive p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/40 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Multimodal Priority Triage
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Combines unstructured complaint text with tabular safety risk flags, service outage states, and community impact radius into 4 triage tiers.
            </p>
            <div className="text-[11px] font-mono text-cyan-400">
              Low • Medium • High • Critical
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-panel-interactive p-6 rounded-2xl border border-slate-800 hover:border-purple-500/40 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Semantic Vector Similarity
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scans historical grievances in &lt;5ms using high-dimensional dense embeddings to surface matching precedents, duplicate alerts, and past fixes.
            </p>
            <div className="text-[11px] font-mono text-purple-400">
              N-Gram & Dense Embeddings Cosine Store
            </div>
          </div>

          {/* Card 4 */}
          <div className="glass-panel-interactive p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/40 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Resolution Time Forecasting
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Forecasts expected days to resolution with realistic bounds and transparent explainable decision rationales for accountability.
            </p>
            <div className="text-[11px] font-mono text-emerald-400">
              Gradient Boosting Regression (MAE 1.4d)
            </div>
          </div>

        </div>
      </section>

      {/* 4. Ready to test CTA */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="relative rounded-3xl bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-slate-900/80 p-8 sm:p-12 border border-blue-500/40 text-center space-y-6 overflow-hidden">
          <div className="relative z-10 space-y-4 max-w-2xl mx-auto">
            <h3 className="font-display font-black text-2xl sm:text-4xl text-white">
              Ready to experience modern civic intelligence?
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm">
              Submit any civic issue to see real-time AI classification, department assignment, priority triage, and historical similarity search.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onNavigate('submit')}
                className="px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-400/20 transition-all hover:scale-105"
              >
                File a Grievance Now
              </button>
              <button
                onClick={() => onNavigate('models')}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm transition-all"
              >
                View ML Metrics & Architecture
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
